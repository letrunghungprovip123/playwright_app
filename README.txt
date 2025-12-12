✅ PHẦN 1 — CÁC KEYWORD SEARCH VỀ PLAYWRIGHT (CHO BÁO CÁO)

Chỉ cần search những keyword này là viết được cả chương Playwright Testing & Automation

🔥 Playwright core concepts

Playwright automation browser

Playwright vs Selenium comparison

Playwright architecture

Playwright browser context and page

Headless browser automation

Cross-browser testing with Playwright

🔥 Playwright for scraping

Playwright for web scraping

Handling dynamic content with Playwright

Playwright page.goto timeout

Evaluating selectors Playwright

Extracting text using Playwright

🔥 Playwright for E2E testing

Playwright assertion best practices

Playwright test runner vs NodeJS script

DOM testing with Playwright

Playwright waitForLoadState networkidle

🔥 Handling authentication

Automating login with Playwright

Playwright fill and click actions

Playwright form automation

🔥 Screenshots & files

Playwright take screenshot

Playwright generate PDF

Playwright buffer upload API

Playwright file handling

🔥 Error handling

Playwright try catch examples

Playwright console message listener

Error debugging in Playwright

🔥 Integration with backend

Integrating Playwright into NodeJS/NestJS

Running Playwright inside Docker

Background jobs Playwright Node

Asynchronous task execution NodeJS

✅ PHẦN 2 — MÔ TẢ CHI TIẾT DỰ ÁN (CHO BÁO CÁO)

Mình viết theo format để bạn đưa thẳng vào báo cáo luôn.

🎯 Tên dự án: Automation Scraper & Testing Platform

Một nền tảng cho phép:

✔ Người dùng tạo các “Task” tự động
✔ Mỗi task có website đích (Target Site)
✔ Khi chạy task → Playwright tự động mở trình duyệt, login (nếu cần), scrape dữ liệu, chụp screenshot và chạy các assertion kiểm thử
✔ Kết quả chạy task được lưu đầy đủ: logs, screenshots, scraped data, test assertions

Hệ thống gồm 2 phần:

⭐ 1) Backend – NestJS Automation Engine
Công nghệ:

NestJS – framework backend

Prisma ORM – kết nối PostgreSQL

PostgreSQL – lưu toàn bộ dữ liệu

Playwright – tự động hóa trình duyệt

Cloudinary – lưu file ảnh screenshot

JWT Auth – đăng nhập bảo vệ API

Chức năng Backend:
✔ Quản lý Task

Tạo task (gắn với website đích)

Chọn target site → tự sinh start_url

Cấu hình login_required từ target_site

Chạy task bất kỳ lúc nào

✔ Chạy Playwright

Khi user bấm RUN:

Backend tạo task_run trong DB

Playwright chạy ở background:

Mở trình duyệt headless

Điều hướng đến website

Login nếu có credentials

Scrape dữ liệu cơ bản

Chụp screenshot → upload Cloudinary

Chạy assertion kiểm thử nội dung

Lưu logs

✔ Test Assertions

Hệ thống hỗ trợ các loại kiểm thử:

TITLE_CONTAINS

ELEMENT_EXISTS

TEXT_EQUALS

Kết quả lưu vào bảng test_assertions.

✔ Scraped Items

Thông tin scrape được lưu:

title

url

price

description

rating

image

extra json

✔ Run Logs

Playwright console logs được gửi vào DB.

⭐ 2) Frontend – Vue 3 Automation Dashboard
Công nghệ:

Vue 3 + Vite

Ant Design Vue

TailwindCSS

Axios + JWT Interceptor

Các trang giao diện:
✔ Page 1: Task Management

CRUD Task

Select Target Site → tự cập nhật URL

Button RUN

Modal Create / Edit

✔ Page 2: Target Site Management

CRUD website mục tiêu

Kiểm soát login mặc định

Gắn credentials

✔ Page 3: Task Detail

Danh sách Assertions

Danh sách Parameters

Run History

✔ Page 4: Run Detail

Screenshot viewer

Logs viewer

Scraped data

Assertions results

✔ Page 5: Dashboard

Số task

Số run thành công / fail

Chart theo ngày

🧠 Dự án giải quyết vấn đề gì? (ý nghĩa thực tế)

Tự động kiểm thử website

Tự động giám sát website (scraper)

Tự động chụp ảnh chứng minh UI

Tự động thu thập dữ liệu E-commerce

Tích hợp được vào CI/CD hoặc cron schedule

🧩 Kiến trúc tổng thể
[Vue Dashboard] 
      ↓
[ NestJS API ] → Prisma ORM → PostgreSQL
      ↓
[ Playwright Runtime ]
      ↓
Cloudinary (upload screenshot)

🏗 PHẦN 3 — KEYWORD DÙNG ĐỂ VẼ USE CASE – SEQUENCE – CLASS DIAGRAM

Bạn chỉ việc đưa các keyword này cho bạn của bạn, người đó search là dựng được UML ngay.

🎯 Use Case Diagram Keywords

user triggers automated task

manage target sites use case

manage automation tasks

execute automation scenario

view run history use case

view test results use case

login authentication use case

web scraping workflow use case

E2E validation workflow use case

🎯 Sequence Diagram Keywords

playwright execution sequence

task run lifecycle sequence

scraping workflow sequence diagram

browser automation flow

API call flow NestJS sequence diagram

create task request sequence

run task request → background worker

data persistence Prisma sequence

🎯 Class Diagram Keywords

entity relationship Prisma schema

automation task class structure

task_runs entity definition

test_assertions class diagram

scraped_items ERD

target_sites ERD

nestJS controller service repository pattern

DTO -> Service -> Prisma Model mapping