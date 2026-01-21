<script setup>
import { ref, onMounted } from 'vue';
import { auth } from '@/firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

import { db } from '@/firebase/config';
import { collection, getDocs, orderBy, query, deleteDoc, doc } from 'firebase/firestore';
const userEmail = ref('');
const currentUserId = ref(null);
const posts = ref([]);

const fetchPosts = async () => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    posts.value = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            excerpt: data.content ? (data.content.length > 100 ? data.content.substring(0, 100) + '...' : data.content) : 'No content',
            author: data.email ? data.email.split('@')[0] : 'Anonymous',
            date: data.createdAt && data.createdAt.toDate ? data.createdAt.toDate().toLocaleDateString() : 'Just now'
        }
    });
}

const deletePost = async (id) => {
    if (confirm("Are you sure you want to delete this post?")) {
        try {
            await deleteDoc(doc(db, "posts", id));
            posts.value = posts.value.filter(post => post.id !== id);
            alert("Post deleted successfully.");
        } catch (error) {
            console.error("Error removing document: ", error);
            alert("Failed to delete post: " + error.message);
        }
    }
}

onMounted(() => {
    fetchPosts();
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            userEmail.value = user.email;
            currentUserId.value = user.uid;
        } else {
            userEmail.value = '';
            currentUserId.value = null;
        }
    });
});

import { signOut } from 'firebase/auth';
import { useRouter } from 'vue-router';

const router = useRouter();

const handleLogout = async () => {
    try {
        await signOut(auth);
        router.push('/login');
    } catch (error) {
        console.error("Error signing out: ", error);
        alert("Failed to logout.");
    }
}
</script>

<template>
  <div class="min-h-screen bg-gray-100 font-sans">
    <!-- Navigation Bar -->
    <nav class="bg-white shadow">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex h-16 justify-between">
          <div class="flex">
            <div class="flex flex-shrink-0 items-center">
              <span class="text-xl font-bold text-indigo-600">MyBlog</span>
            </div>
            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
              <router-link to="/home" class="inline-flex items-center border-b-2 border-indigo-500 px-1 pt-1 text-sm font-medium text-gray-900">Home</router-link>
              <router-link to="/profile" class="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">Profile</router-link>
            </div>
          </div>
          <div class="flex items-center space-x-4">
             <router-link to="/createPost" class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Create Post</router-link>
             <button type="button" @click="handleLogout" class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Logout</button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="py-10">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
           <h2 v-if="userEmail" class="mb-4 text-xl font-medium text-indigo-600">Welcome, {{ userEmail }}</h2>
           <h1 class="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Latest Updates</h1>
           <p class="mt-3 text-xl text-gray-500 sm:mt-4">Insights and thoughts from our team.</p>
        </div>
        
        <div class="mt-12 grid gap-5 mx-auto lg:grid-cols-3 lg:max-w-none">
          <article v-for="post in posts" :key="post.id" class="flex flex-col overflow-hidden rounded-lg shadow-lg">
            <div class="flex flex-1 flex-col justify-between bg-white p-6">
              <div class="flex-1">
                <p class="text-sm font-medium text-indigo-600">
                  <a href="#" class="hover:underline">Article</a>
                </p>
                <div class="mt-2 block">
                  <p class="text-xl font-semibold text-gray-900">{{ post.title }}</p>
                  <p class="mt-3 text-base text-gray-500">{{ post.excerpt }}</p>
                </div>
              </div>
              <div class="mt-6 flex items-center justify-between">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                    <span class="sr-only">{{ post.author }}</span>
                    <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-bold text-xs">{{ post.author.charAt(0).toUpperCase() }}</div>
                    </div>
                    <div class="ml-3">
                    <p class="text-sm font-medium text-gray-900">
                        <span class="hover:underline">{{ post.author }}</span>
                    </p>
                    <div class="flex space-x-1 text-sm text-gray-500">
                        <time :datetime="post.date">{{ post.date }}</time>
                    </div>
                    </div>
                </div>
              </div>
              <div class="mt-4 flex space-x-3 border-t pt-4">
                  <router-link :to="'/post/' + post.id" class="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Read more</router-link>
                  <router-link v-if="currentUserId === post.authorId" :to="'/edit/' + post.id" class="text-gray-600 hover:text-gray-900 font-medium text-sm">Edit</router-link>
                  <button v-if="currentUserId === post.authorId" @click="deletePost(post.id)" class="text-red-600 hover:text-red-900 font-medium text-sm">Delete</button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
</style>