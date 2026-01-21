<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { db, auth } from '@/firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const route = useRoute();
const router = useRouter();
const title = ref('');
const content = ref('');
const loading = ref(true);

onMounted(async () => {
    if (!auth.currentUser) {
        router.push('/login');
        return;
    }

    try {
        const docRef = doc(db, 'posts', route.params.id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.authorId !== auth.currentUser.uid) {
                alert("You are not authorized to edit this post.");
                router.push('/home');
                return;
            }
            title.value = data.title;
            content.value = data.content;
        } else {
            alert("Post not found.");
            router.push('/home');
        }
    } catch (err) {
        console.error("Error fetching post:", err);
    } finally {
        loading.value = false;
    }
});

const updatePost = async () => {
    try {
        const docRef = doc(db, 'posts', route.params.id);
        await updateDoc(docRef, {
            title: title.value,
            content: content.value
        });
        alert("Post updated successfully!");
        router.push('/post/' + route.params.id);
    } catch (err) {
        console.error("Error updating post:", err);
        alert("Failed to update post: " + err.message);
    }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
    <div class="w-full max-w-2xl space-y-8">
      <div v-if="loading" class="text-center">Loading...</div>
      <div v-else class="rounded-xl bg-white p-10 shadow-xl ring-1 ring-gray-900/5">
        <div class="mb-8 text-center">
          <h2 class="text-3xl font-bold tracking-tight text-gray-900">Edit Post</h2>
        </div>

        <form @submit.prevent="updatePost" class="space-y-6">
          <div class="space-y-2">
            <label for="title" class="block text-sm font-semibold leading-6 text-gray-900">Post Title</label>
            <div class="relative rounded-md shadow-sm">
              <input type="text" v-model="title" id="title" class="block w-full rounded-md border-0 py-3 px-4 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" required />
            </div>
          </div>

          <div class="space-y-2">
            <label for="content" class="block text-sm font-semibold leading-6 text-gray-900">Content</label>
            <div class="relative rounded-md shadow-sm">
              <textarea v-model="content" id="content" rows="8" class="block w-full rounded-md border-0 py-3 px-4 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6" required></textarea>
            </div>
          </div>

          <div class="pt-4 flex gap-4">
             <button type="button" @click="$router.back()" class="flex-1 justify-center rounded-lg bg-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-300">Cancel</button>
            <button type="submit" class="flex-1 justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500">Update Post</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
