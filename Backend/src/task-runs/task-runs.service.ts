import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { chromium, Page } from 'playwright';
import { TaskRunsGateway } from './task-runs.gateway';

// Strict Run Status
export type RunStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'PASSED'
  | 'FAILED'
  | 'CANCELLED';

export const RUN_STATUS: Record<RunStatus, RunStatus> = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  PASSED: 'PASSED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
};

@Injectable()
export class TaskRunsService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
    private taskRunsGateway: TaskRunsGateway,
  ) {}

  // 🚀 Trigger Playwright Automation
  async triggerRun(taskId: number, userId: number): Promise<any> {
    const task = await this.prisma.tasks.findUnique({
      where: { id: taskId },
    });

    if (!task) throw new NotFoundException('Task not found');
    if (!task.is_active) throw new BadRequestException('Task inactive');

    // 📝 Tạo record ban đầu
    const run = await this.prisma.task_runs.create({
      data: {
        task_id: taskId,
        status: RUN_STATUS.PENDING,
        triggered_by_id: userId,
        started_at: new Date(), // đánh dấu thời điểm bắt đầu ngay
      },
    });

    // ⚙️ Chuyển sang RUNNING ngay lập tức
    const runningRun = await this.prisma.task_runs.update({
      where: { id: run.id },
      data: { status: RUN_STATUS.RUNNING, started_at: new Date() },
    });

    // 🔴 Emit realtime
    this.taskRunsGateway.emitRunUpdated(runningRun);

    // 🚀 Chạy Playwright async — không chặn API response
    this.runPlaywright(Number(run.id), task.start_url).catch((err) => {
      console.error('Playwright runtime error:', err.message);
    });

    return {
      message: 'Automation run triggered successfully 🚀',
      runId: run.id,
    };
  }

  // 🧠 Playwright Execution
  private async runPlaywright(runId: number, url: string) {
    console.log('=== ▶ START PLAYWRIGHT RUN ===');
    console.log('Run ID:', runId);
    console.log('Start URL:', url);
    const run = await this.prisma.task_runs.findUnique({
      where: { id: runId },
      include: { tasks: true },
    });

    if (!run) throw new NotFoundException(`Run ${runId} not found`);
    console.log('✔ Loaded run record');
    const task = run.tasks;
    if (!task) throw new NotFoundException(`Task not found for run ${runId}`);
    console.log('✔ Task found:', task.id, task.name);
    // Load credentials
    const credentials = await this.prisma.site_credentials.findMany({
      where: { target_site_id: task.target_site_id },
    });

    console.log('✔ Credentials loaded:', credentials.length);
    // Load target site config
    const site = await this.prisma.target_sites.findUnique({
      where: { id: task.target_site_id },
    });
    if (!site) throw new NotFoundException('Target site not found');

    console.log('✔ Target site found:', site.name);
    // Mapping selectors from DB
    const siteCfg = {
      loginUsername: site.login_username_selector,
      loginPassword: site.login_password_selector,
      loginSubmit: site.login_submit_selector,
      loginSuccess: site.login_success_selector,
      loginUrl: site.login_url,
      item: site.item_selector,
      title: site.title_selector,
      image: site.image_selector,
      price: site.price_selector,
      description: site.description_selector,
      rating: site.rating_selector,
    };

    console.log('🔧 Site selectors loaded:', siteCfg);
    await this.prisma.task_runs.update({
      where: { id: runId },
      data: { status: RUN_STATUS.RUNNING, started_at: new Date() },
    });

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    page.on('console', (msg) => {
      this.prisma.run_logs
        .create({
          data: {
            task_run_id: runId,
            level: 'info',
            message: msg.text(),
          },
        })
        .catch(() => {});
    });

    let hasAssertionFailure = false;

    try {
      console.log('🌐 Navigating to start URL:', url);
      // ==== GOTO START URL ====
      await page.goto(url, { timeout: 25000 });

      console.log('✔ Page loaded');
      // ==================================================
      // 🔐 LOGIN MULTI-ACCOUNT (IF REQUIRED)
      // ==================================================
      // ==================================================
      // 🔐 LOGIN MULTI-ACCOUNT (IF REQUIRED)
      // ==================================================
      if (task.login_required) {
        console.log('=== 🔐 LOGIN REQUIRED ===');

        for (const cred of credentials) {
          console.log(`--- LOGIN ATTEMPT: ${cred.username} ---`);

          let status: 'SUCCESS' | 'FAILED' = 'FAILED';
          let errorMessage: string | null = null;

          try {
            const context = await browser.newContext();
            const loginPage = await context.newPage();

            await loginPage.goto(site.login_url || url);

            if (siteCfg.loginUsername)
              await loginPage.fill(siteCfg.loginUsername, cred.username);

            if (siteCfg.loginPassword)
              await loginPage.fill(
                siteCfg.loginPassword,
                cred.password_encrypted,
              );

            if (siteCfg.loginSubmit) await loginPage.click(siteCfg.loginSubmit);

            await loginPage.waitForLoadState('networkidle');
            await loginPage.waitForTimeout(1000);

            // Check login success selector
            if (siteCfg.loginSuccess) {
              const successVisible = await loginPage
                .locator(siteCfg.loginSuccess)
                .isVisible()
                .catch(() => false);

              if (successVisible) {
                console.log(`❌ Login FAILED: ${cred.username}`);
                status = 'FAILED';
                errorMessage = 'Username or password incorrect';
                await this.saveLoginAttempt({
                  runId,
                  credId: Number(cred.id),
                  username: cred.username,
                  status,
                  error: errorMessage,
                });

                await context.close();
                continue;
              }
            }

            console.log(`✅ Login OK: ${cred.username}`);
            status = 'SUCCESS';

            await this.saveLoginAttempt({
              runId,
              credId: Number(cred.id),
              username: cred.username,
              status,
            });

            await context.close();
          } catch (e: any) {
            console.log(`❌ Login Error for ${cred.username}:`, e.message);

            await this.saveLoginAttempt({
              runId,
              credId: Number(cred.id),
              username: cred.username,
              status: 'FAILED',
              error: e.message,
            });
          }
        }
      }

      // ==================================================
      // 🔍 SCRAPING
      // ==================================================

      const params = await this.prisma.task_params.findMany({
        where: { task_id: task.id },
      });
      const cfg = Object.fromEntries(params.map((p) => [p.key, p.value]));

      const itemSelector =
        siteCfg.item || cfg.item_selector || '.product-grid-item';
      const titleSelector =
        siteCfg.title || cfg.title_selector || '.product-grid-title';
      const imageSelector =
        siteCfg.image || cfg.image_selector || '.product-grid-image img';
      const priceSelector =
        siteCfg.price || cfg.price_selector || '.product-grid-price-new-text';
      const descriptionSelector =
        siteCfg.description || cfg.description_selector || null;
      const ratingSelector = siteCfg.rating || cfg.rating_selector || null;

      console.log('🧩 Final selectors being used:');
      console.log({
        itemSelector,
        titleSelector,
        imageSelector,
        priceSelector,
        descriptionSelector,
        ratingSelector,
      });

      const items = await page.$$(itemSelector);
      console.log(`FOUND ITEMS = ${items.length}`);

      const maxItems = task.max_items ?? items.length;
      const limited = Math.min(items.length, maxItems);

      let scrapedCount = 0;

      for (let i = 0; i < limited; i++) {
        const el = items[i];

        const safeText = async (selector: string) =>
          el.$eval(selector, (el) => el.textContent?.trim()).catch(() => null);

        const title = await safeText(titleSelector);
        const imageUrl = await el
          .$eval(imageSelector, (el) => el.getAttribute('src'))
          .catch(() => null);
        const priceText = await safeText(priceSelector);
        const description = descriptionSelector
          ? await safeText(descriptionSelector)
          : title;

        if (!priceText || !imageUrl) {
          console.log(`⚠️ Skipped item ${i}: missing price or image`);
          continue;
        }

        const match = priceText.match(/([₫$€]|VND|USD)?\s*([\d.,]+)/i);
        const currency = match?.[1] || '₫';
        const price = match ? parseFloat(match[2].replace(/[.,]/g, '')) : null;

        const ratingText = ratingSelector
          ? await safeText(ratingSelector)
          : null;
        const rating = ratingText ? parseFloat(ratingText) : null;

        console.log(`🟢 ITEM ${scrapedCount}`);
        console.log({ title, imageUrl, price, currency });

        await this.prisma.scraped_items.create({
          data: {
            task_run_id: runId,
            title: title || 'Unknown',
            url,
            image_url: imageUrl,
            description,
            price,
            currency,
            rating,
            position: scrapedCount,
          },
        });

        scrapedCount++;
      }

      await this.prisma.run_logs.create({
        data: {
          task_run_id: runId,
          level: 'info',
          message: `Scraped ${scrapedCount} / ${items.length} items`,
        },
      });

      // Screenshot
      const screenshotBuffer = await page.screenshot();
      const uploaded = await this.cloudinary.uploadImage({
        buffer: screenshotBuffer,
        originalname: 'screenshot.png',
        mimetype: 'image/png',
      } as any);

      await this.prisma.task_run_files.create({
        data: {
          task_run_id: runId,
          file_type: 'screenshot',
          storage_path: uploaded.secure_url,
          mime_type: 'image/png',
          file_size_bytes: BigInt(`${screenshotBuffer.length}`),
        },
      });

      // Assertions
      hasAssertionFailure = await this.evaluateAssertions(
        page,
        runId,
        Number(task.id),
      );

      const finalStatus = hasAssertionFailure
        ? RUN_STATUS.FAILED
        : RUN_STATUS.PASSED;

      const finishedRun = await this.prisma.task_runs.update({
        where: { id: runId },
        data: {
          status: finalStatus,
          finished_at: new Date(),
          // duration_ms: bạn có thể tính:
          // duration_ms: finishedAt.getTime() - runningRun.started_at.getTime()
        },
      });

      // 🔴 Emit realtime
      this.taskRunsGateway.emitRunUpdated(finishedRun);
    } catch (err: any) {
      await this.prisma.run_logs.create({
        data: {
          task_run_id: runId,
          level: 'error',
          message: err.message,
        },
      });
      const failedRun = await this.prisma.task_runs.update({
        where: { id: runId },
        data: {
          status: RUN_STATUS.FAILED,
          finished_at: new Date(),
          error_message: err.message,
        },
      });

      // 🔴 Emit realtime
      this.taskRunsGateway.emitRunUpdated(failedRun);
    } finally {
      await browser.close();
    }
  }

  // 🛑 Cancel
  async cancelRun(runId: number) {
    const run = await this.prisma.task_runs.findUnique({
      where: { id: runId },
    });
    if (!run) throw new NotFoundException('Run not found');

    const status = run.status as RunStatus;
    if (
      [RUN_STATUS.PASSED, RUN_STATUS.FAILED, RUN_STATUS.CANCELLED].includes(
        status,
      )
    ) {
      throw new BadRequestException(`Cannot cancel run: ${status}`);
    }

    const cancelledRun = await this.prisma.task_runs.update({
      where: { id: runId },
      data: {
        status: RUN_STATUS.CANCELLED,
        finished_at: new Date(),
      },
    });

    this.taskRunsGateway.emitRunUpdated(cancelledRun);
  }

  // 📜 History list
  async findByTask(taskId: number, query: any) {
    const page = Number(query.page) || 1;
    const pageSize = Number(query.pageSize) || 10;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task_runs.findMany({
        where: { task_id: taskId },
        orderBy: { started_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.task_runs.count({ where: { task_id: taskId } }),
    ]);

    return {
      items,
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // 🔍 Detail
  async findOne(runId: number) {
    return this.prisma.task_runs.findUnique({
      where: { id: runId },
      include: {
        tasks: true,
        run_logs: true,
        scraped_items: true,
        task_run_files: true,
      },
    });
  }
  private async evaluateAssertions(page: Page, runId: number, taskId: number) {
    console.log('=== 🔍 START ASSERTIONS ===');
    console.log('Task ID:', taskId, 'Run ID:', runId);

    const assertions = await this.prisma.task_assertions.findMany({
      where: { task_id: taskId },
    });

    console.log(`📝 Loaded ${assertions.length} assertions from DB`);

    let hasFailure = false;

    for (const a of assertions) {
      console.log('\n-------------------------------------');
      console.log('▶ RUN ASSERTION:', {
        id: a.id,
        type: a.type,
        selector: a.selector,
        expected: a.expected,
      });

      let passed = false;
      let actual = '';
      const expected = a.expected ?? '';

      try {
        switch (a.type) {
          case 'TITLE_CONTAINS': {
            actual = await page.title();
            passed = actual.includes(expected);

            console.log('  - Page Title:', actual);
            console.log('  - Expected to contain:', expected);
            console.log('  - Passed:', passed);

            break;
          }

          case 'ELEMENT_EXISTS': {
            if (!a.selector) {
              actual = 'missing selector';
              passed = false;
              console.log('  ❌ Missing selector');
            } else {
              const el = await page.$(a.selector);
              passed = !!el;
              actual = passed ? 'found' : 'not found';

              console.log('  - Selector:', a.selector);
              console.log('  - Actual:', actual);
              console.log('  - Passed:', passed);
            }
            break;
          }

          case 'TEXT_EQUALS': {
            if (!a.selector) {
              actual = 'missing selector';
              passed = false;
              console.log('  ❌ Missing selector');
            } else {
              const el = await page.$(a.selector);
              actual = el ? (await el.innerText()).trim() : '';

              passed = actual === expected;

              console.log('  - Selector:', a.selector);
              console.log('  - Extracted Text:', actual);
              console.log('  - Expected:', expected);
              console.log('  - Passed:', passed);
            }
            break;
          }

          default:
            actual = 'unknown assertion type';
            passed = false;
            console.log('  ❌ Unknown assertion type:', a.type);
            break;
        }
      } catch (err: any) {
        actual = 'error';
        passed = false;
        console.log('  ❌ ERROR during assertion:', err.message);
      }

      if (!passed) hasFailure = true;

      console.log('➡ Saving assertion result to DB');

      await this.prisma.test_assertions.create({
        data: {
          task_run_id: runId,
          name: a.type,
          expected_value: expected,
          actual_value: actual,
          passed,
          message: passed ? 'OK' : 'Assertion failed',
        },
      });

      console.log('✔ Saved:', { passed, actual });
    }

    console.log('=== ✅ ASSERTIONS FINISHED ===');
    console.log('Any Failure:', hasFailure);

    return hasFailure;
  }

  private async saveLoginAttempt({
    runId,
    credId,
    username,
    status,
    error,
  }: {
    runId: number;
    credId: number | null;
    username: string | null;
    status: 'SUCCESS' | 'FAILED';
    error?: string | null;
  }) {
    return this.prisma.login_attempts.create({
      data: {
        task_run_id: runId,
        site_credential_id: credId,
        username,
        status,
        error_message: error ?? null,
      },
    });
  }
}
