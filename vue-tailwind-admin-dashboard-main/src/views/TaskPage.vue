<template>
    <admin-layout>
        <!-- Đây là nơi hiển thị trang con như TaskList, History, Detail -->
        <router-view />
    </admin-layout>
</template>

<script setup>
import AdminLayout from '../components/layout/AdminLayout.vue'

// Không cần JavaScript logic trong file này
</script>

<style scoped>
/* Không cần CSS */
</style>
