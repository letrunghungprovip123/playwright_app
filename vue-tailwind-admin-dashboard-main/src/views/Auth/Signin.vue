<template>
  <FullScreenLayout>
    <div class="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div class="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-900">
        <div class="flex flex-col flex-1 w-full lg:w-1/2">
          <div class="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <div class="mb-5 sm:mb-8">
                <h1 class="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign In
                </h1>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  Enter your email and password to sign in!
                </p>
              </div>

              <form @submit.prevent="handleSubmit">
                <div class="space-y-5">

                  <!-- Email -->
                  <div>
                    <label class="mb-1.5 block text-sm font-medium dark:text-gray-400">
                      Email <span class="text-error-500">*</span>
                    </label>
                    <input v-model="email" type="email" placeholder="info@gmail.com"
                      class="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 dark:text-white/90"
                      required />
                  </div>

                  <!-- Password -->
                  <div>
                    <label class="mb-1.5 block text-sm font-medium dark:text-gray-400">
                      Password <span class="text-error-500">*</span>
                    </label>
                    <div class="relative">
                      <input v-model="password" :type="showPassword ? 'text' : 'password'"
                        placeholder="Enter your password"
                        class="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pl-4 pr-11 text-sm text-gray-800 dark:text-white/90"
                        required />
                      <span @click="togglePasswordVisibility"
                        class="absolute z-30 text-gray-500 -translate-y-1/2 cursor-pointer right-4 top-1/2 dark:text-gray-400">
                        👁
                      </span>
                    </div>
                  </div>

                  <!-- Submit Button -->
                  <div>
                    <button type="submit" :disabled="loading"
                      class="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white bg-brand-500 rounded-lg shadow-theme-xs disabled:opacity-60">
                      <span v-if="loading">Signing in...</span>
                      <span v-else>Sign In</span>
                    </button>
                  </div>

                </div>
              </form>

            </div>
          </div>
        </div>

        <!-- Right Layout (Không thay đổi gì) -->
        <div class="relative items-center hidden w-full h-full lg:w-1/2 bg-brand-950 dark:bg-white/5 lg:grid">
          <div class="flex items-center justify-center z-1">
            <common-grid-shape />
            <div class="flex flex-col items-center max-w-xs">
              <router-link to="/" class="block mb-4">
                <img width="231" height="48" src="/images/logo/auth-logo.svg" alt="Logo" />
              </router-link>
              <p class="text-center text-gray-400 dark:text-white/60">
                Free and Open-Source Tailwind CSS Admin Dashboard Template
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  </FullScreenLayout>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import CommonGridShape from '@/components/common/CommonGridShape.vue'
import FullScreenLayout from '@/components/layout/FullScreenLayout.vue'
import { useAuthStore } from '../../store/auth'
import { AuthAPI } from '../../api/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const handleSubmit = async () => {
  if (!email.value || !password.value)
    return message.warning("Please enter credentials!")

  loading.value = true
  try {
    const data = {
      email: email.value,
      password: password.value
    }

    const res = await AuthAPI.login(data)

    auth.setAuth(res.data.access_token, res.data.user)


    message.success("Login successful!")
    router.push('/')

  } catch (err) {
    // console.log(err)
    message.error(err?.response?.data?.message || "Wrong email or password!")
  } finally {
    loading.value = false
  }
}
</script>
