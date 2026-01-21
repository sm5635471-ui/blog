<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { db, auth } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

const route = useRoute();
const post = ref(null);
const loading = ref(true);
const error = ref(null);
const currentUserId = ref(auth.currentUser?.uid);

onMounted(async () => {
  try {
    const docRef = doc(db, 'posts', route.params.id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      post.value = { id: docSnap.id, ...docSnap.data() };
    } else {
      error.value = "Post not found.";
    }
  } catch (err) {
    error.value = "Error loading post: " + err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-100 font-sans py-10 px-4">
    <div class="max-w-3xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <div v-if="loading" class="p-10 text-center text-gray-500">Loading...</div>
      <div v-else-if="error" class="p-10 text-center text-red-500">{{ error }}</div>
      <div v-else class="p-8">
         <div class="mb-6">
            <h1 class="text-4xl font-bold text-gray-900 mb-2">{{ post.title }}</h1>
            <div class="text-sm text-gray-500">
                By <span class="font-medium text-indigo-600">{{ post.email }}</span> 
                <span v-if="post.createdAt"> on {{ post.createdAt.toDate().toLocaleDateString() }}</span>
            </div>
         </div>
         
         <div class="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {{ post.content }}
         </div>

         <div class="mt-8 pt-6 border-t flex space-x-4">
            <router-link to="/home" class="text-indigo-600 hover:text-indigo-800 font-medium">← Back to Home</router-link>
            <router-link v-if="currentUserId === post.authorId" :to="'/edit/' + post.id" class="text-indigo-600 hover:text-indigo-800 font-medium">Edit Post</router-link>
         </div>
      </div>
    </div>
  </div>
</template>
