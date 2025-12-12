<template>
  <a-drawer
    :open="open"
    :width="480"
    :title="site ? `Credentials for ${site.name}` : 'Credentials'"
    placement="right"
    @close="handleClose"
  >
    <div v-if="!site">
      <p class="text-gray-500">No site selected.</p>
      <a-button @click="handleClose">Close</a-button>
      return
    </div>

    <!-- Header -->
    <div class="mb-4">
      <div class="text-sm text-gray-500">
        Base URL:
        <span class="font-mono text-blue-600">{{ site.base_url }}</span>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex justify-between items-center mb-3">
      <h3 class="font-semibold">Credentials</h3>
      <a-button type="primary" size="small" @click="openCreate">
        + Add Credential
      </a-button>
    </div>

    <!-- Table -->
    <a-table
      :columns="columns"
      :data-source="items"
      :loading="loading"
      row-key="id"
      size="small"
      bordered
    >
      <template #is_active="{ record }">
        <span>
          <span v-if="record.is_active">🟢 Active</span>
          <span v-else>🔴 Disabled</span>
        </span>
      </template>

      <template #action="{ record }">
        <div class="flex gap-2">
          <a-button size="small" @click="openEdit(record)">Edit</a-button>
          <a-popconfirm
            title="Delete this credential?"
            ok-text="Yes"
            cancel-text="No"
            @confirm="onDelete(record.id)"
          >
            <a-button danger size="small">Delete</a-button>
          </a-popconfirm>
        </div>
      </template>
    </a-table>

    <!-- Modal Create / Edit -->
    <a-modal
      v-model:open="showModal"
      :title="editing ? 'Edit Credential' : 'Add Credential'"
      @ok="onSubmit"
      ok-text="Save"
    >
      <a-form layout="vertical">
        <a-form-item label="Label" required>
          <a-input v-model:value="form.label" placeholder="Admin account / Test user..." />
        </a-form-item>

        <a-form-item label="Username" required>
          <a-input v-model:value="form.username" />
        </a-form-item>

        <a-form-item label="Password" required>
          <a-input-password v-model:value="form.password" />
        </a-form-item>

        <a-form-item label="Note">
          <a-textarea v-model:value="form.note" rows="2" />
        </a-form-item>

        <a-form-item label="Active">
          <a-switch v-model:checked="form.is_active" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-drawer>
</template>

<script setup>
import { ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { SiteCredentialsAPI } from '../api/credentials'

const props = defineProps({
  open: { type: Boolean, default: false },
  site: { type: Object, default: null }
})

const emits = defineEmits(['close'])

const loading = ref(false)
const items = ref([])
const showModal = ref(false)
const editing = ref(false)
const editingId = ref(null)

const form = ref({
  label: '',
  username: '',
  password: '',
  note: '',
  is_active: true
})

const columns = [
  { title: 'Label', dataIndex: 'label' },
  { title: 'Username', dataIndex: 'username' },
  {
    title: 'Active',
    dataIndex: 'is_active',
    key: 'is_active',
    slots: { customRender: 'is_active' }
  },
  {
    title: 'Actions',
    key: 'action',
    width: 180,
    slots: { customRender: 'action' }
  }
]

function handleClose() {
  emits('close')
}

watch(
  () => props.open,
  (val) => {
    if (val && props.site) {
      loadCredentials()
    }
  }
)

async function loadCredentials() {
  if (!props.site) return
  loading.value = true
  try {
    const res = await SiteCredentialsAPI.listBySite(props.site.id)
    items.value = res.data
  } catch {
    message.error('Failed to load credentials')
  }
  loading.value = false
}

function openCreate() {
  editing.value = false
  editingId.value = null
  form.value = {
    label: '',
    username: '',
    password: '',
    note: '',
    is_active: true
  }
  showModal.value = true
}

function openEdit(record) {
  editing.value = true
  editingId.value = record.id
  form.value = {
    label: record.label,
    username: record.username,
    password: record.password, 
    note: record.note,
    is_active: record.is_active
  }
  showModal.value = true
}

async function onSubmit() {
  if (!props.site) return

  if (!form.value.label || !form.value.username) {
    message.warning('Label & Username are required')
    return
  }

  try {
    if (editing.value) {
      const payload = {
        label: form.value.label,
        username: form.value.username,
        note: form.value.note,
        is_active: form.value.is_active
      }
      // Nếu user nhập password mới thì gửi kèm
      if (form.value.password) {
        payload.password = form.value.password
      }

      await SiteCredentialsAPI.update(editingId.value, payload)
      message.success('Credential updated')
    } else {
      await SiteCredentialsAPI.create(props.site.id, {
        ...form.value
      })
      message.success('Credential created')
    }

    showModal.value = false
    loadCredentials()
  } catch {
    message.error('Save credential failed')
  }
}

async function onDelete(id) {
  try {
    await SiteCredentialsAPI.delete(id)
    message.success('Credential deleted')
    loadCredentials()
  } catch {
    message.error('Delete failed')
  }
}
</script>
