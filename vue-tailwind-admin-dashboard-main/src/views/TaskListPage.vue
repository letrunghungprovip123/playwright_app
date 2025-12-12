<template>
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">Tasks ⚙️</h1>
        <a-button type="primary" @click="openCreateModal">
            + New Task
        </a-button>
    </div>

    <!-- Table -->
    <a-table :columns="columns" :data-source="tasks" :loading="loading" row-key="id" bordered>
        <template #action="{ record }">
            <div class="flex gap-2">
                <a-button type="default" size="small" @click="openEditModal(record)">
                    Edit
                </a-button>
                <a-button size="small" @click="goToHistory(record.id)">
                    Details
                </a-button>
                <a-button size="small" @click="openAssertions(record)">
                    Assertions
                </a-button>

            </div>
        </template>
    </a-table>

    <!-- Modal -->
    <a-modal v-model:open="showModal" :title="editMode ? 'Edit Task' : 'Create Task'" ok-text="Save"
        @ok="editMode ? updateTask() : createTask()">
        <a-form layout="vertical">
            <a-form-item label="Task Name" required>
                <a-input v-model:value="form.name" />
            </a-form-item>

            <a-form-item label="Target Site" required>
                <a-select v-model:value="form.target_site_id" placeholder="Select a website" :options="siteOptions"
                    @change="onTargetSiteChanged" />
            </a-form-item>

            <a-form-item label="Start URL">
                <a-input v-model:value="form.start_url" disabled />
            </a-form-item>

            <a-form-item label="Max Items (optional)">
                <a-input-number v-model:value="form.max_items" :min="1" class="w-full" />
            </a-form-item>

            <a-form-item label="Description">
                <a-textarea v-model:value="form.description" rows="3" />
            </a-form-item>
        </a-form>
    </a-modal>

    <TaskAssertionsDrawer :open="showAssertions" :task="selectedTask" @close="showAssertions = false" />
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { message, Modal } from "ant-design-vue";
import AdminLayout from "../components/layout/AdminLayout.vue";
import { TasksAPI } from "../api/tasks";
import { TaskRunsAPI } from "../api/task-runs";
import { TargetSitesAPI } from "../api/sites";
import TaskAssertionsDrawer from "../components/TaskAssertionsDrawer.vue"
import { useRouter } from "vue-router";

const router = useRouter();
const tasks = ref([]);
const targetSites = ref([]);
const loading = ref(false);
const showModal = ref(false);
const editMode = ref(false);
const editingId = ref(null);
const showAssertions = ref(false)
const selectedTask = ref(null)

function openAssertions(task) {
    selectedTask.value = task
    showAssertions.value = true
}


const form = ref({
    name: "",
    target_site_id: null,
    start_url: "",
    max_items: null,
    description: "",
});

function goToHistory(taskId) {
    router.push(`/task/${taskId}/history`);
}
const columns = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Name", dataIndex: "name" },
    { title: "URL", dataIndex: "start_url" },
    {
        title: "Active",
        dataIndex: "is_active",
        customRender: ({ text }) => (text ? "🟢" : "🔴"),
    },
    {
        title: "Action",
        key: "action",
        width: 260,
        slots: { customRender: "action" },
    },
];

// Target site select
const siteOptions = computed(() =>
    targetSites.value?.map((s) => ({ label: s.name, value: s.id }))
);

function onTargetSiteChanged(id) {
    const site = targetSites.value?.find((s) => s.id === id);
    if (site) {
        form.value.start_url = site.base_url;
        form.value.login_required = site.default_login_required;
    }
}

async function loadData() {
    try {
        loading.value = true;
        const taskRes = await TasksAPI.list();
        TargetSitesAPI.list().then((data) => { console.log(data.data); targetSites.value = data.data }).catch((err) => console.log(err));

        tasks.value = taskRes.data.items ?? [];
        // targetSites.value = siteRes.data.items ?? [];
    } catch (err) {
        message.error("Failed to load data");
    } finally {
        loading.value = false;
    }
}

function openCreateModal() {
    editMode.value = false;
    editingId.value = null;
    form.value = {
        name: "",
        target_site_id: null,
        start_url: "",
        max_items: null,
        description: "",
    };
    showModal.value = true;
}

function openEditModal(t) {
    editMode.value = true;
    editingId.value = t.id;
    form.value = { ...t };
    showModal.value = true;
}

async function createTask() {
    if (!form.value.target_site_id) return message.warning("Select Target Site!");
    try {
        await TasksAPI.create({
            ...form.value,
            task_type: "SCRAPER",
        });
        message.success("Task created!");
        showModal.value = false;
        loadData();
    } catch (err) {
        message.error(err.response?.data?.message || "Create failed");
    }
}

async function updateTask() {
    try {
        await TasksAPI.update(editingId.value, {
            ...form.value,
            task_type: "SCRAPER",
        });
        message.success("Updated!");
        showModal.value = false;
        loadData();
    } catch {
        message.error("Update failed");
    }
}

function deleteTask(id) {
    Modal.confirm({
        title: "Confirm delete",
        content: "Are you sure you want to delete this task?",
        okText: "Delete",
        cancelText: "Cancel",
        okType: "danger",

        onOk() {
            return TasksAPI.delete(id)
                .then(() => {
                    message.success("Deleted!");
                    loadData();
                })
                .catch(() => {
                    message.error("Delete failed");
                });
        },
    });
}
async function triggerRun(id) {
    try {
        await TaskRunsAPI.trigger(id);
        message.success("Triggered 🚀");
    } catch (err) {
        message.error(err.response?.data?.message || "Trigger failed");
    }
}

onMounted(loadData);
</script>

<style scoped></style>
