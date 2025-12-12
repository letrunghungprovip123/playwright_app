<template>
  <a-drawer
    :open="open"
    :width="520"
    :title="task ? `Assertions for ${task.name}` : 'Assertions'"
    placement="right"
    @close="handleClose"
  >
    <div v-if="!task">
      <p class="text-gray-500">No task selected.</p>
      <a-button @click="handleClose">Close</a-button>
      return
    </div>

    <!-- Header -->
    <div class="mb-3 text-sm text-gray-500">
      Task ID: <b>{{ task.id }}</b>
    </div>

    <!-- Add button -->
    <div class="flex justify-between items-center mb-3">
      <h3 class="font-semibold">Assertions</h3>
      <a-button type="primary" size="small" @click="openCreate">
        + Add Assertion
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
      <template #type="{ record }">
        <a-tag color="blue">{{ record.type }}</a-tag>
      </template>

      <template #action="{ record }">
        <div class="flex gap-2">
          <a-button size="small" @click="openEdit(record)">Edit</a-button>
          <a-popconfirm
            title="Delete this assertion?"
            ok-text="Yes"
            cancel-text="No"
            @confirm="onDelete(record.id)"
          >
            <a-button danger size="small">Delete</a-button>
          </a-popconfirm>
        </div>
      </template>
    </a-table>

    <!-- Modal -->
    <a-modal
      v-model:open="showModal"
      :title="editing ? 'Edit Assertion' : 'Add Assertion'"
      @ok="onSubmit"
      ok-text="Save"
    >
      <a-form layout="vertical">
        <a-form-item label="Assertion Type" required>
          <a-select v-model:value="form.type" :options="typeOptions" />
        </a-form-item>

        <a-form-item label="Selector (optional)">
          <a-input v-model:value="form.selector" placeholder=".class, #id, tag..." />
        </a-form-item>

        <a-form-item label="Expected Value (optional)">
          <a-input v-model:value="form.expected" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-drawer>
</template>

<script setup>
import { ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { AssertionsAPI } from '../api/assertions'

const props = defineProps({
  open: Boolean,
  task: Object
})

const emits = defineEmits(['close'])

const loading = ref(false)
const items = ref([])

const showModal = ref(false)
const editing = ref(false)
const editingId = ref(null)

const form = ref({
  type: 'TITLE_CONTAINS',
  selector: '',
  expected: ''
})

const typeOptions = [
  { label: 'TITLE_CONTAINS', value: 'TITLE_CONTAINS' },
  { label: 'ELEMENT_EXISTS', value: 'ELEMENT_EXISTS' },
  { label: 'TEXT_EQUALS', value: 'TEXT_EQUALS' }
]

const columns = [
  { title: 'Type', dataIndex: 'type', key: 'type', slots: { customRender: 'type' } },
  { title: 'Selector', dataIndex: 'selector' },
  { title: 'Expected', dataIndex: 'expected' },
  { title: 'Action', key: 'action', width: 160, slots: { customRender: 'action' } }
]

watch(
  () => props.open,
  (val) => {
    if (val && props.task) loadAssertions()
  }
)

async function loadAssertions() {
  if (!props.task) return
  loading.value = true
  try {
    const res = await AssertionsAPI.list(props.task.id)
    items.value = res.data
  } catch {
    message.error('Failed to load assertions')
  }
  loading.value = false
}

function openCreate() {
  editing.value = false
  editingId.value = null
  form.value = { type: 'TITLE_CONTAINS', selector: '', expected: '' }
  showModal.value = true
}

function openEdit(row) {
  editing.value = true
  editingId.value = row.id
  form.value = {
    type: row.type,
    selector: row.selector,
    expected: row.expected
  }
  showModal.value = true
}

async function onSubmit() {
  if (!props.task) return
  try {
    if (editing.value) {
      await AssertionsAPI.update(props.task.id, editingId.value, form.value)
      message.success('Assertion updated')
    } else {
      await AssertionsAPI.create(props.task.id, form.value)
      message.success('Assertion created')
    }

    showModal.value = false
    loadAssertions()
  } catch {
    message.error('Save assertion failed')
  }
}

async function onDelete(id) {
  try {
    await AssertionsAPI.delete(props.task.id, id)
    message.success('Assertion deleted')
    loadAssertions()
  } catch {
    message.error('Delete failed')
  }
}

function handleClose() {
  emits('close')
}
</script>
