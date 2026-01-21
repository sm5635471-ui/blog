<script setup>
import { ref, onMounted } from 'vue';
import { auth, db } from '@/firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useRouter } from 'vue-router';

const router = useRouter();
const user = ref(null);
const myPosts = ref([]);
const loading = ref(true);

const fetchMyPosts = async (uid) => {
    try {
        const q = query(
            collection(db, 'posts'),
            where('authorId', '==', uid),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        myPosts.value = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            date: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().toLocaleDateString() : 'Unknown date'
        }));
    } catch (error) {
        console.error("Error fetching my posts:", error);
    } finally {
        loading.value = false;
    }
};

const deletePost = async (id) => {
    if (confirm("Are you sure you want to delete this post?")) {
        try {
            await deleteDoc(doc(db, "posts", id));
            myPosts.value = myPosts.value.filter(post => post.id !== id);
        } catch (error) {
            alert("Failed to delete post: " + error.message);
        }
    }
}

onMounted(() => {
    onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
            user.value = currentUser;
            fetchMyPosts(currentUser.uid);
        } else {
            router.push('/login');
        }
    });
});
</script>

<template>
<div class="min-h-screen bg-gray-100 font-sans py-10 px-4">
    <div class="max-w-4xl mx-auto space-y-8">
        <!-- Profile Card -->
        <div class="bg-white rounded-lg shadow-md p-8 flex items-center space-x-6">
            <div class="h-20 w-20 rounded-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
                {{ user?.email?.charAt(0).toUpperCase() }}
            </div>
            <div>
                <h1 class="text-2xl font-bold text-gray-900">User Profile</h1>
                <p class="text-gray-600">{{ user?.email }}</p>
                <p class="text-sm text-gray-500 mt-1">Member since {{ user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'Unknown' }}</p>
            </div>
            
        </div>

         <div class="flex justify-between items-center">
             <h2 class="text-2xl font-bold text-gray-900">My Posts</h2>
            <router-link to="/createPost" class="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                + Create New Post
            </router-link>
        </div>

        <!-- Posts List -->
        <div v-if="loading" class="text-center text-gray-500 py-10">Loading your posts...</div>
        <div v-else-if="myPosts.length === 0" class="text-center bg-white rounded-lg shadow p-10">
            <p class="text-gray-500 text-lg">You haven't posted anything yet.</p>
            <router-link to="/createPost" class="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">
                Create your first post
            </router-link>
        </div>
        <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            <div v-for="post in myPosts" :key="post.id" class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <div class="p-6">
                    <h3 class="text-xl font-semibold text-gray-900 mb-2 truncate">{{ post.title }}</h3>
                    <p class="text-gray-500 text-sm mb-4 line-clamp-2">{{ post.content }}</p>
                    <div class="flex items-center justify-between mt-4">
                        <span class="text-xs text-gray-400">{{ post.date }}</span>
                        <div class="flex space-x-3">
                             <router-link :to="'/post/' + post.id" class="text-indigo-600 hover:text-indigo-900 text-sm font-medium">View</router-link>
                             <router-link :to="'/edit/' + post.id" class="text-gray-600 hover:text-gray-900 text-sm font-medium">Edit</router-link>
                             <button @click="deletePost(post.id)" class="text-red-600 hover:text-red-900 text-sm font-medium">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
</template>
