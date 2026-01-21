<script setup>
import { auth, db } from '@/firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import {ref} from 'vue';
import { useRouter } from 'vue-router';

    const router = useRouter();
    const title =ref('');
        const content = ref('');
    import { serverTimestamp } from 'firebase/firestore';

    const createPost = async() => {
        console.log("Attempting to create post...");
        console.log("Current User:", auth.currentUser);

        if (!auth.currentUser) {
            alert("You must be logged in to post. Redirecting to login...");
            router.push('/login');
            return;
        }

        try {
            await addDoc(collection(db, 'posts'), {
                title: title.value,
                content: content.value,
                authorId: auth.currentUser.uid,
                email: auth.currentUser.email,
                createdAt: serverTimestamp(),
            });
            console.log("Post created successfully!");
            router.push('/home');
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Failed to publish post: " + error.message);
        }
    }
// No Vue logic as requested
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
    <div class="w-full max-w-2xl space-y-8">
      <div class="rounded-xl bg-white p-10 shadow-xl ring-1 ring-gray-900/5">
        <div class="mb-8 text-center">
          <h2 class="text-3xl font-bold tracking-tight text-gray-900">Create a New Post</h2>
          <p class="mt-2 text-sm text-gray-600">Share your thoughts with the world</p>
        </div>

        <form @submit.prevent="createPost" class="space-y-6" action="#" method="POST">
          <div class="space-y-2">
            <label for="title" class="block text-sm font-semibold leading-6 text-gray-900">Post Title</label>
            <div class="relative rounded-md shadow-sm">
              <input type="text" v-model="title" name="title" id="title" class="block w-full rounded-md border-0 py-3 px-4 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 transition-all duration-200 ease-in-out" placeholder="Enter an engaging title" />
            </div>
          </div>

          <div class="space-y-2">
            <label for="content" class="block text-sm font-semibold leading-6 text-gray-900">Content</label>
            <div class="relative rounded-md shadow-sm">
              <textarea v-model="content" id="content" name="content" rows="8" class="block w-full rounded-md border-0 py-3 px-4 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 transition-all duration-200 ease-in-out" placeholder="Write your masterpiece here..."></textarea>
            </div>
          </div>

          <div class="pt-4">
            <button type="submit" class="flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-500 hover:shadow-indigo-500/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all duration-200 ease-in-out transform hover:-translate-y-0.5">
              Publish Post
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>