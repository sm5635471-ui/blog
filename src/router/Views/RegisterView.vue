<script setup>
    import { ref } from 'vue';
    import { createUserWithEmailAndPassword } from 'firebase/auth';
    import { auth } from '@/firebase/config';
    import { useRouter} from 'vue-router';

    import { signOut } from 'firebase/auth';
    const router = useRouter();
    const email = ref('');
    const password = ref('');
    const name = ref('');
    const errorMessage = ref('');
    import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
    import { db } from '@/firebase/config';

    const register = async() => {
        if (!email.value || !password.value || !name.value) {
            errorMessage.value = 'Please fill in all fields';
            return;
        }
       
        if (password.value.length <= 6) {
            errorMessage.value = 'Password must be more than 6 characters';
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value);
            const user = userCredential.user;

            // Save user profile to Firestore
            await setDoc(doc(db, "users", user.uid), {
                name: name.value,
                email: email.value,
                createdAt: serverTimestamp()
            });
            
            await signOut(auth); // Sign out so they have to log in manually
            alert("Registration successful! Please log in.");
            router.push('/login');
        } catch (error) {
            console.error(error);
            errorMessage.value = error.message;
        }
    }
// No Vue logic as requested
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <div class="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
      <h2 class="mb-6 text-center text-2xl font-bold text-gray-900">Register</h2>
      <form @submit.prevent="register" class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700">Full Name</label>
          <div class="mt-1">
            <input id="name" name="name" type="text" v-model="name" autocomplete="name" required class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
          </div>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-700">Email address</label>
          <div class="mt-1">
            <input id="email" name="email" type="email" v-model="email" autocomplete="email" required class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
          </div>
        </div>

        <div>
           <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
           <div class="mt-1">
             <input id="password" name="password" type="password" v-model="password" autocomplete="new-password" required class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
           </div>
        </div>
        <div class="text-red-500">{{ errorMessage }}</div>

        <div>
          <button type="submit" class="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">Register</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
</style>