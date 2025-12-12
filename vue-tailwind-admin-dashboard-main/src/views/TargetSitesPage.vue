<template>
    <admin-layout>
        <div class="flex justify-between items-center mb-4">
            <h1 class="text-2xl font-bold">Target Sites 🌐</h1>
            <div class="flex gap-2">
                <a-input-search v-model:value="search" placeholder="Search site..." allow-clear @search="loadSites"
                    style="width: 260px" />
                <a-button type="primary" @click="openCreateModal">
                    + New Site
                </a-button>
            </div>
        </div>

        <a-table :columns="columns" :data-source="sites" :loading="loading" row-key="id" bordered>
            <template #base_url="{ record }">
                <a :href="record.base_url" target="_blank" class="font-mono text-blue-600">{{ record.base_url }}</a>
            </template>

            <template #login="{ record }">
                <span>
                    <span v-if="record.default_login_required">
                        <LockOutlined /> Required
                    </span>
                    <span v-else>
                        <UnlockOutlined /> Public
                    </span>
                </span>
            </template>

            <template #action="{ record }">
                <div class="flex gap-2">
                    <a-button size="small" @click="openCredentials(record)">
                        Credentials
                    </a-button>
                    <a-button size="small" @click="openEditModal(record)">
                        Edit
                    </a-button>
                    <a-popconfirm title="Delete this site?" ok-text="Yes" cancel-text="No"
                        @confirm="deleteSite(record.id)">
                        <a-button danger size="small">Delete</a-button>
                    </a-popconfirm>
                </div>
            </template>
        </a-table>

        <!-- Create / Edit Modal -->
        <a-modal v-model:open="showModal" :title="editMode ? 'Edit Target Site' : 'Create Target Site'"
            @ok="editMode ? updateSite() : createSite()" ok-text="Save">
            <a-form layout="vertical">
                <a-form-item label="Name" required>
                    <a-input v-model:value="form.name" placeholder="Shopee, MWC, LMS..." />
                </a-form-item>

                <a-form-item label="Base URL" required>
                    <a-input v-model:value="form.base_url" placeholder="https://example.com" />
                </a-form-item>

                <a-form-item label="Description">
                    <a-textarea v-model:value="form.description" rows="3" placeholder="Optional description..." />
                </a-form-item>

                <a-form-item label="Default requires login?">
                    <a-switch v-model:checked="form.default_login_required" />
                </a-form-item>

                <!-- 🔐 LOGIN SELECTORS -->
                <a-divider orientation="left">Login Selectors</a-divider>

                <a-form-item label="Login Url Selector">
                    <a-input v-model:value="form.login_url" placeholder='e.g. input[name="username"]' />
                </a-form-item>

                <a-form-item label="Username Selector">
                    <a-input v-model:value="form.login_username_selector" placeholder='e.g. input[name="username"]' />
                </a-form-item>

                <a-form-item label="Password Selector">
                    <a-input v-model:value="form.login_password_selector" placeholder='e.g. input[name="password"]' />
                </a-form-item>

                <a-form-item label="Submit Button Selector">
                    <a-input v-model:value="form.login_submit_selector" placeholder="button[type=submit]" />
                </a-form-item>

                <a-form-item label="Login Error Selector">
                    <a-input v-model:value="form.login_success_selector" placeholder=".header-user" />
                </a-form-item>

                <!-- 🛒 SCRAPING SELECTORS -->
                <a-divider orientation="left">Scraping Selectors</a-divider>

                <a-form-item label="Item Selector">
                    <a-input v-model:value="form.item_selector" placeholder=".product-item, .card" />
                </a-form-item>

                <a-form-item label="Title Selector">
                    <a-input v-model:value="form.title_selector" placeholder=".product-title" />
                </a-form-item>

                <a-form-item label="Image Selector">
                    <a-input v-model:value="form.image_selector" placeholder=".product-image img" />
                </a-form-item>

                <a-form-item label="Price Selector">
                    <a-input v-model:value="form.price_selector" placeholder=".price, .product-price" />
                </a-form-item>

                <a-form-item label="Description Selector">
                    <a-input v-model:value="form.description_selector" placeholder=".desc, .product-desc" />
                </a-form-item>

                <a-form-item label="Rating Selector">
                    <a-input v-model:value="form.rating_selector" placeholder=".rating-value" />
                </a-form-item>

            </a-form>
        </a-modal>

        <!-- Credentials Drawer -->
        <SiteCredentialsDrawer :open="showCredDrawer" :site="selectedSite" @close="showCredDrawer = false" />
    </admin-layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import AdminLayout from '../components/layout/AdminLayout.vue'
import { TargetSitesAPI } from '../api/sites'
import { LockOutlined, UnlockOutlined } from '@ant-design/icons-vue'
import SiteCredentialsDrawer from '../components/SiteCredentialsDrawer.vue'

const sites = ref([])
const loading = ref(false)
const search = ref('')

const showModal = ref(false)
const editMode = ref(false)
const editingId = ref(null)

const showCredDrawer = ref(false)
const selectedSite = ref(null)

const form = ref({
    name: '',
    base_url: '',
    description: '',
    default_login_required: false,

    // login selectors
    login_url: '',
    login_username_selector: '',
    login_password_selector: '',
    login_submit_selector: '',
    login_success_selector: '',

    // scraping selectors
    item_selector: '',
    title_selector: '',
    image_selector: '',
    price_selector: '',
    description_selector: '',
    rating_selector: ''
})


const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: 'Name', dataIndex: 'name' },
    {
        title: 'Base URL',
        dataIndex: 'base_url',
        key: 'base_url',
        slots: { customRender: 'base_url' }
    },
    {
        title: 'Login',
        dataIndex: 'default_login_required',
        key: 'login',
        slots: { customRender: 'login' }
    },
    {
        title: 'Action',
        key: 'action',
        width: 260,
        slots: { customRender: 'action' }
    }
]

async function loadSites() {
    loading.value = true
    try {
        const res = await TargetSitesAPI.list(search.value || undefined)
        // backend đang trả list (không pagination)
        sites.value = res.data
    } catch {
        message.error('Failed to load sites')
    }
    loading.value = false
}

function openCreateModal() {
    editMode.value = false
    editingId.value = null
    form.value = {
        name: '',
        base_url: '',
        description: '',
        default_login_required: false
    }
    showModal.value = true
}

function openEditModal(site) {
    editMode.value = true
    editingId.value = site.id
    form.value = {
        name: site.name,
        base_url: site.base_url,
        description: site.description,
        default_login_required: site.default_login_required,

        login_url: site.login_url,
        login_username_selector: site.login_username_selector,
        login_password_selector: site.login_password_selector,
        login_submit_selector: site.login_submit_selector,
        login_success_selector: site.login_success_selector,

        item_selector: site.item_selector,
        title_selector: site.title_selector,
        image_selector: site.image_selector,
        price_selector: site.price_selector,
        description_selector: site.description_selector,
        rating_selector: site.rating_selector
    }

    showModal.value = true
}

async function createSite() {
    if (!form.value.name || !form.value.base_url) {
        message.warning('Name & Base URL are required')
        return
    }

    try {
        await TargetSitesAPI.create(form.value)
        message.success('Site created')
        showModal.value = false
        loadSites()
    } catch {
        message.error('Create failed')
    }
}

async function updateSite() {
    if (!editingId.value) return

    try {
        await TargetSitesAPI.update(editingId.value, form.value)
        message.success('Site updated')
        showModal.value = false
        loadSites()
    } catch {
        message.error('Update failed')
    }
}

async function deleteSite(id) {
    try {
        await TargetSitesAPI.delete(id)
        message.success('Site deleted')
        loadSites()
    } catch {
        message.error('Delete failed')
    }
}

function openCredentials(site) {
    selectedSite.value = site
    showCredDrawer.value = true
}

onMounted(loadSites)
</script>
