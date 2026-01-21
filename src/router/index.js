import { createRouter, createWebHistory } from 'vue-router'
import LoginView from './Views/LoginView.vue'
import RegisterView from './Views/RegisterView.vue'
import HomeView from './Views/HomeView.vue'
import CreatePostView from './Views/CreatePostView.vue'

import { auth } from '@/firebase/config';
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [{
    path: '/',
    redirect: '/login'
  },
  {
    name:'login',
    path:'/login',
    component:LoginView,
    meta:{
      requiresAuth:false,
    }
  },
{
  name:'Register',
  path:'/register',
  component:RegisterView,
  meta:{
    requiresAuth:false,
  }
 
},
{
  name:'Home',
  path:'/home',
  component:HomeView,
  meta:{
    requiresAuth:true,
  }

},
{ 
  name:'createPost',
  path:'/createPost',
  component:CreatePostView,
  meta:{
    requiresAuth:true,
  }
},
{
  name: 'postDetail',
  path: '/post/:id',
  component: () => import('./Views/PostDetailView.vue'),
  meta: { requiresAuth: true }
},
{
  name: 'editPost',
  path: '/edit/:id',
  component: () => import('./Views/EditPostView.vue'),
  meta: { requiresAuth: true }
},
{
  name: 'profile',
  path: '/profile',
  component: () => import('./Views/ProfileView.vue'),
  meta: { requiresAuth: true }
}],
})
router.beforeEach((to, from, next) => {
  const user = auth.currentUser;
  if (to.meta.requiresAuth && !user) {
    next('/login')
  } else {
    next()
  }
});
export default router
