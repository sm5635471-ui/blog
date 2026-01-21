<script setup>
    import { ref } from 'vue';
    import { signInWithEmailAndPassword } from 'firebase/auth';
    import { auth } from '@/firebase/config';
    import { useRouter} from 'vue-router';
    const router = useRouter();
    const email = ref('');
    const password = ref('');
    const errorMessage = ref('');
const login = async() => {
    if (!email.value || !password.value) {
        errorMessage.value = 'Please enter email and password';
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, email.value, password.value);
        router.push('/home');
    } catch (error) {
        console.error("Login error:", error.code);
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
             // Redirect new users to register
             alert("Account not found or incorrect password. If you are new, please register.");
             router.push('/register');
        } else {
            errorMessage.value = error.message;
        }
    }
}
// No Vue logic as requested
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <div class="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
      <h2 class="mb-6 text-center text-2xl font-bold text-gray-900">Login</h2>
      <form @submit.prevent="login" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700">Email address</label>
          <div class="mt-1">
            <input id="email" name="email"  type="email" v-model="email" autocomplete="email" required class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
          </div>
        </div>

        <div>
           <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
           <div class="mt-1">
             <input id="password" name="password" type="password" v-model="password" autocomplete="current-password" required class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
           </div>
        </div>

        <div>
          <button type="submit" class="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">Sign in</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
</style>