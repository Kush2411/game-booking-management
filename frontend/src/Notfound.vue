<template>
  <div class="not-found-container">
    <h1>404 - Page Not Found</h1>
    <p>The page you are looking for does not exist.</p>
    <router-link to="/Home" class="home-link">Go to Home</router-link>
  </div>
</template>
<script>
export default {
  name: "NotFound",
};
</script>
<style scoped>
.not-found-container {
  text-align: center;
  padding: 50px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #f8f8f7;
}
h1 {
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 20px;
}
p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 30px;
}
.home-link {
  display: inline-block;
  padding: 10px 20px;
  background-color: #e50914;
  color: white;
  text-decoration: none;
  border-radius: 5px;
  font-size: 1rem;
}
.home-link:hover {
  background-color: #e50914;
}
</style>