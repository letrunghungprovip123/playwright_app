<template>
    <!-- HEADER -->
    <div class="flex justify-between items-center mb-4">
        <div>
            <h1 class="text-2xl font-bold">Task Run History</h1>

            <p class="text-gray-600">
                Task: <span class="font-semibold">{{ task?.name }}</span>
            </p>
        </div>

        <div class="flex items-center gap-2">
            <!-- BACK BUTTON -->
            <a-button @click="goBack" class="!flex !items-center gap-2">
                <ArrowLeftOutlined class="" />
                <div>Back</div>
            </a-button>

            <!-- RUN NOW -->
            <a-button type="primary" @click="triggerRun" class="!flex !items-center gap-2">
                <PlayCircleOutlined />
                <div>Run Playwright Now</div>
            </a-button>
        </div>
    </div>

    <!-- STATS -->
    <div class="grid grid-cols-4 gap-4 mb-6">
        <a-card>
            <div class="text-gray-500 text-sm">Total Runs</div>
            <div class="text-xl font-bold">{{ stats.total }}</div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Passed</div>
            <div class="text-xl font-bold text-green-600">{{ stats.passed }}</div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Failed</div>
            <div class="text-xl font-bold text-red-600">{{ stats.failed }}</div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Success Rate</div>
            <div class="text-xl font-bold">{{ stats.successRate }}%</div>
        </a-card>
    </div>

    <!-- TABLE -->
    <a-table :columns="columns" :data-source="runs" row-key="id" bordered :loading="loading" :pagination="{
        current: page,
        pageSize: pageSize,
        total: total,
        onChange: onPageChange
    }">

        <!-- STATUS TAG -->
        <template #status="{ text }">
            <a-tag v-if="text === 'PASSED'" color="green" class="!inline-flex !items-center gap-2">
                <CheckCircleOutlined />
                <div>PASSED</div>
            </a-tag>

            <a-tag v-else-if="text === 'FAILED'" color="red" class="!inline-flex !items-center gap-2">
                <CloseCircleOutlined />
                <div>FAILED</div>
            </a-tag>

            <a-tag v-else-if="text === 'RUNNING'" color="blue" class="!inline-flex !items-center gap-2">
                <SyncOutlined spin />
                <div>RUNNING</div>
            </a-tag>

            <a-tag v-else>{{ text }}</a-tag>
        </template>

        <!-- ACTIONS -->
        <template #actions="{ record }">
            <div class="flex gap-2">
                <a-button size="small" @click="openRunDetail(record.id)" :disable="record.status === 'RUNNING'"
                    class="!flex !items-center gap-2">
                    <EyeOutlined />
                    <div>View</div>
                </a-button>

                <a-button size="small" class="!flex !items-center gap-2" danger v-if="record.status === 'RUNNING'"
                    @click="cancelRun(record.id)">
                    <StopOutlined />
                    <div>Cancel</div>
                </a-button>
            </div>
        </template>

    </a-table>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue"
import { useRoute, useRouter } from "vue-router"
import { message } from "ant-design-vue"
import dayjs from "dayjs"
import { socket } from "../api/socket";
import {
    EyeOutlined,
    StopOutlined,
    ArrowLeftOutlined,
    PlayCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    SyncOutlined,
} from "@ant-design/icons-vue"

import { TasksAPI } from "../api/tasks"
import { TaskRunsAPI } from "../api/task-runs"

const route = useRoute()
const router = useRouter()

const taskId = Number(route.params.taskId)

const task = ref(null)
const runs = ref([])
const loading = ref(false)

const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const stats = ref({
    total: 0,
    passed: 0,
    failed: 0,
    successRate: 0,
})

const columns = [
    { title: "Run ID", dataIndex: "id", width: 80 },

    {
        title: "Started",
        dataIndex: "started_at",
        customRender: ({ text }) => dayjs(text).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
        title: "Finished",
        dataIndex: "finished_at",
        customRender: ({ text }) =>
            text ? dayjs(text).format("YYYY-MM-DD HH:mm:ss") : "—",
    },
    { title: "Duration (ms)", dataIndex: "duration_ms" },

    {
        title: "Status",
        dataIndex: "status",
        key: "status",
        slots: { customRender: "status" },
    },
    {
        title: "Actions",
        key: "actions",
        width: 160,
        slots: { customRender: "actions" },
    },
]

async function loadTask() {
    const res = await TasksAPI.detail(taskId)
    task.value = res.data
}

async function loadRuns() {
    loading.value = true

    try {
        const res = await TaskRunsAPI.listByTask(taskId, {
            page: page.value,
            pageSize: pageSize.value,
        })

        runs.value = res.data.items ?? []
        total.value = res.data.total

        // Update stats
        stats.value.total = res.data.total
        stats.value.passed = runs.value.filter((r) => r.status === "PASSED").length
        stats.value.failed = runs.value.filter((r) => r.status === "FAILED").length

        stats.value.successRate =
            stats.value.total > 0
                ? Math.round((stats.value.passed / stats.value.total) * 100)
                : 0
    } catch (e) {
        message.error("Failed to load history")
    }

    loading.value = false
}

function goBack() {
    router.push("/task")
}

function onPageChange(p) {
    page.value = p
    loadRuns()
}

function openRunDetail(id) {
    router.push(`/task-runs/${id}`)
}

async function triggerRun() {
    await TaskRunsAPI.trigger(taskId)
    message.success("Triggered successfully")
    loadRuns()
}

async function cancelRun(id) {
    await TaskRunsAPI.cancel(id)
    message.success("Run cancelled")
    loadRuns()
}
function recomputeStats() {
    stats.value.total = runs.value.length;
    stats.value.passed = runs.value.filter(r => r.status === "PASSED").length;
    stats.value.failed = runs.value.filter(r => r.status === "FAILED").length;

    stats.value.successRate =
        stats.value.total > 0
            ? Math.round((stats.value.passed / stats.value.total) * 100)
            : 0;
}

function handleRunUpdated(payload) {
    if (payload.task_id !== taskId) return;

    const idx = runs.value.findIndex(r => r.id === payload.id);

    if (idx !== -1) {
        // Cập nhật item cũ
        runs.value[idx] = { ...runs.value[idx], ...payload };
    } else {
        // Chỉ thêm nếu đang ở page 1
        if (page.value === 1) {
            runs.value.unshift(payload);

            // Giới hạn lại số lượng theo pageSize
            if (runs.value.length > pageSize.value) {
                runs.value.pop();
            }
        }
    }

    // Force re-render
    runs.value = [...runs.value];

    recomputeStats();
}

onMounted(() => {
    loadTask()
    loadRuns()
    socket.on("task_run_updated", handleRunUpdated);
})
onBeforeUnmount(() => {
    socket.off("task_run_updated", handleRunUpdated);
});
</script>


<style scoped>
.icon-center {
    vertical-align: middle !important;
}
</style>
