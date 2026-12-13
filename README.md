# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).


------------------------------------------------------------------------------
to run locally

to run this project locally you must run first php backend project 
then run command :
npm run dev -- --host
you must make .env file:

comment this: VITE_API_URL=https://nael-store.site.je/backend
uncomment this: VITE_API_URL=http://localhost:8686


------------------------------------------------------------------------------
to deploy to server:
uncomment this: VITE_API_URL=https://nael-store.site.je/backend
comment this: VITE_API_URL=http://localhost:8686

then run command:
> npm run build

this will generate folder "dist"
then upload this folder to infinityfree hosting inside nael project
note: don't remove "backend" folder ..
    only remove other files and replace them that built
