<template>

    <!-- HEADER -->
    <div class="flex justify-between items-center mb-6">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <PlayCircleOutlined /> Task Run #{{ runId }}
            </h1>

            <p class="text-gray-600">
                Task: <span class="font-semibold">{{ detail?.task?.name }}</span>
            </p>
        </div>

        <a-button @click="goBack" class="!flex !items-center gap-2">
            <ArrowLeftOutlined /> <span>Back</span>
        </a-button>
    </div>

    <!-- STATUS CARDS -->
    <div class="grid grid-cols-4 gap-4 mb-6">
        <a-card>
            <div class="text-gray-500 text-sm">Status</div>
            <div class="text-xl font-bold" :class="statusColor(detail?.status)">
                {{ detail?.status }}
            </div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Started</div>
            <div class="text-xl font-bold">{{ format(detail?.started_at) }}</div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Finished</div>
            <div class="text-xl font-bold">
                {{ detail?.finished_at ? format(detail?.finished_at) : '—' }}
            </div>
        </a-card>

        <a-card>
            <div class="text-gray-500 text-sm">Duration</div>
            <div class="text-xl font-bold">
                {{ duration }} sec
            </div>
        </a-card>
    </div>

    <!-- SCREENSHOT -->
    <a-card title="Screenshot" class="mb-6">
        <div v-if="screenshot">
            <img :src="fixUrl(screenshot)" class="rounded border w-full max-w-[600px]" />
        </div>
        <div v-else class="text-gray-400">
            No screenshot available.
        </div>
    </a-card>

    <!-- ASSERTIONS -->
    <a-card title="Assertions" class="!mb-6">
        <a-table :columns="assertionColumns" :data-source="assertions" row-key="id" bordered>
            <template #assert_result="{ record }">
                <a-tag :color="record.passed ? 'green' : 'red'" class="!inline-flex !items-center gap-1">
                    <CheckCircleOutlined v-if="record.passed" />
                    <CloseCircleOutlined v-else />
                    <span>{{ record.passed ? "PASS" : "FAIL" }}</span>
                </a-tag>
            </template>
        </a-table>
    </a-card>

    <!-- LOGIN ATTEMPTS -->
    <a-card title="Automatic Multi Login Attempts" class="!mb-6">

        <a-table :columns="loginColumns" :data-source="loginAttempts" row-key="id" bordered>

            <!-- STATUS BADGE -->
            <template #status="{ record }">
                <a-tag :color="record.status === 'SUCCESS' ? 'green' : 'red'" class="!inline-flex !items-center gap-1">
                    <CheckCircleOutlined v-if="record.status === 'SUCCESS'" />
                    <CloseCircleOutlined v-else />
                    <span>{{ record.status }}</span>
                </a-tag>
            </template>

            <!-- CREDENTIAL LABEL -->
            <template #credential_label="{ record }">
                {{ record.credential?.label || "—" }}
            </template>

            <!-- PASSWORD FIELD (NEW) -->
            <template #password="{ record }">
                <a-input-password :value="record.credential?.password_encrypted" readonly
                    class="w-40 !select-none cursor-default" />
            </template>

            <!-- ATTEMPT TIME -->
            <template #attempt_time="{ record }">
                {{ format(record.attempted_at) }}
            </template>

        </a-table>
    </a-card>



    <!-- SCRAPED ITEMS -->
    <a-card title="Scraped Items">
        <a-table :columns="itemColumns" :data-source="items" row-key="id" bordered>

            <!-- Render IMAGE -->
            <template #image="{ record }">
                <img :src="fixUrl(record.image_url)" class="w-14 h-14 object-cover rounded border"
                    v-if="record.image_url" />
                <span v-else>—</span>
            </template>

        </a-table>
    </a-card>

</template>

<script setup>
import { ref, onMounted, computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import dayjs from "dayjs"

import {
    ArrowLeftOutlined,
    PlayCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined
} from "@ant-design/icons-vue"

import { TaskRunsAPI } from "../api/task-runs"
import { ScrapedItemsAPI } from "../api/scraped-items"
import { RunFilesAPI } from "../api/files"
import { AssertionsAPI } from "../api/assertions"
import { SiteCredentialsAPI } from '../api/credentials'
const route = useRoute()
const router = useRouter()

const runId = Number(route.params.runId)

const detail = ref(null)
const items = ref([])
const assertions = ref()
const screenshot = ref(null)
const loginAttempts = ref([])
async function loadLoginAttempts() {
    const res = await SiteCredentialsAPI.listLoginAttempt(runId)
    loginAttempts.value = res.data ?? []
}

function goBack() {
    router.back()
}

// ===============================
// FORMAT HELPERS
// ===============================
function format(dateStr) {
    return dateStr ? dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss") : "—"
}

function fixUrl(url) {
    if (!url) return null
    if (url.startsWith("//")) return "https:" + url
    return url
}

function statusColor(status) {
    return {
        "text-green-600": status === "PASSED",
        "text-red-600": status === "FAILED",
        "text-blue-600": status === "RUNNING"
    }
}

const duration = computed(() => {
    if (!detail.value?.finished_at || !detail.value?.started_at) return "—"
    const diff = dayjs(detail.value.finished_at).diff(dayjs(detail.value.started_at))
    return (diff / 1000).toFixed(1)
})

// ===============================
// TABLE COLUMNS
// ===============================
const assertionColumns = [
    { title: "ID", dataIndex: "id" },
    { title: "Type", dataIndex: "name" },
    { title: "Expected", dataIndex: "expected_value" },
    { title: "Actual", dataIndex: "actual_value" },
    {
        title: "Result",
        dataIndex: "passed",
        slots: { customRender: "assert_result" } // FIXED
    },
]


const loginColumns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "Credential Label", dataIndex: ["credential", "label"] },
    { title: "Username", dataIndex: "username" },

    {
        title: "Password",
        key: "password",
        slots: { customRender: "password" },
    },

    {
        title: "Status",
        dataIndex: "status",
        customRender: ({ text }) => {
            return text === "SUCCESS"
                ? "🟢 SUCCESS"
                : "🔴 FAILED"
        }
    },
    {
        title: "Error Message",
        dataIndex: "error_message",
        customRender: ({ text }) => text || "—"
    },
    {
        title: "Attempted At",
        dataIndex: "attempted_at",
        customRender: ({ text }) => dayjs(text).format("YYYY-MM-DD HH:mm:ss")
    },
]


const itemColumns = [
    { title: "ID", dataIndex: "id", width: 70 },
    { title: "Title", dataIndex: "title" },
    { title: "Description", dataIndex: "description" },
    { title: "Price", dataIndex: "price" },
    {
        title: "Image",
        key: "image",
        slots: { customRender: "image" },
        width: 100
    }
]

// ===============================
// LOAD DATA
// ===============================
async function loadDetail() {
    const res = await TaskRunsAPI.detail(runId)
    detail.value = res.data

    const res2 = await AssertionsAPI.listTestByRunId(detail.value.task_id, runId);
    assertions.value = Array.isArray(res2.data) ? res2.data : [res2.data];
    console.log("bên trong:", assertions.value)

}

async function loadScreenshot() {
    const res = await RunFilesAPI.list(runId)
    const file = res.data?.find(f => f.file_type === "screenshot")
    screenshot.value = file?.storage_path ?? null
}

async function loadItems() {
    const res = await ScrapedItemsAPI.list(runId)
    items.value = res.data ?? []
}

onMounted(async () => {

    await loadDetail()

    await loadLoginAttempts()

    await loadScreenshot()
    await loadItems()
})
</script>

<style scoped></style>
