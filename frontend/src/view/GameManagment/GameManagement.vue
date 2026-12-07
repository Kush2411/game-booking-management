<template>
  <div class="main-container">
    <div class="game-header">
      <p class="text-xl font-bold mb-4">Game Management</p>
      <Button @click="BackToGameList" class="back-btn">Back</Button>
    </div>
    <!-- Game Category -->
    <div class="surface-0 rounded-lg p-4 my-4">
      <div class="text-lg font-semibold mb-2">Game Category</div>
      <div class="my-3 grid">
        <div class="col-12 md:col-4">
          <label for="category" class="block text-base mb-1 font-medium">
            Select Category <span class="text-red-500">*</span>
          </label>
          <DropDownRequire
            id="myDropdown"
            v-model="vmodel.category"
            :options="categories"
            option-label="name"
            option-value="id"
            :validation="v$.vmodel.category"
            placeholder="Select a Category"
            PropName="Category"
            class="w-full"
          />
        </div>

        <!-- Empty Column (for balancing into 2-col grid) -->
        <div class="col-12 md:col-6"></div>
      </div>
    </div>

    <!-- Basic Details -->
    <div class="my-4 surface-0 rounded-lg p-4">
      <div class="text-lg font-semibold mb-2">Basic Details</div>

      <!-- Game Name -->
      <div class="my-3">
        <label for="name" class="block mb-1 font-medium">
          Game Name <span class="text-red-500">*</span>
        </label>
        <InputRequiredText
          id="name"
          v-model="vmodel.name"
          class="w-full"
          placeholder="Enter game name"
          :validation="v$.vmodel.name"
          PropName="Game Name"
        />
      </div>

      <!-- Description -->
      <div class="my-3">
        <label for="desc" class="block mb-1 font-medium">Description</label>
        <Textarea
          id="desc"
          v-model="vmodel.description"
          rows="3"
          class="w-full"
          placeholder="Enter description"
        />
      </div>

<div class="grid col-12">

      <div class="col-6 md:col-6">
        <label class="block font-medium mb-1">
          Weekday Price Per Hour <span class="text-red-500">*</span>
        </label>
        <InputRequiredNumber
          v-model="vmodel.pricePerHour"
          class="w-full"
          placeholder="Enter price per hour"
          :validation="v$.vmodel.pricePerHour"
          PropName="Price PerHour"
        />
      </div>

      <div class="col-6 md:col-6">
        <label class="block font-medium mb-1">
          Weekend Price Per Hour <span class="text-red-500">*</span>
        </label>
        <InputRequiredNumber
          v-model="vmodel.pricePerHourWeekend"
          class="w-full"
          placeholder="Enter price per hour"
          :validation="v$.vmodel.pricePerHourWeekend"
          PropName="Price PerHour"
        />
      </div>
</div>

      <div class="my-3">
        <label class="block mb-1 font-medium">
          Upload Image <span class="text-red-500">*</span>
        </label>
        <div class="flex flex-wrap gap-3">
          <label
            for="game-image-upload"
            class="p-5 flex items-center justify-center border border-1 border-300 surface-card rounded-md cursor-pointer p-component transition-colors hover:border-primary"
            style="height: 5.5rem"
          >
            <i class="pi pi-plus text-xl"></i>
            <input
              id="game-image-upload"
              type="file"
              accept="image/png, image/jpeg, image/jpg"
              class="hidden"
              @change="handleMultipleImageUpload"
            />
          </label>

          <!-- Preview uploaded images -->
          <div
            v-for="(image, index) in vmodel.images"
            :key="index"
            class="relative group"
          >
            <div
              class="w-24 h-24 rounded-md overflow-hidden border border-surface-300 shadow-sm flex items-center justify-center bg-gray-100"
            >
              <img
                :src="image.path"
                alt="Uploaded"
                class="max-w-full max-h-full object-contain"
              />
            </div>
            <button
              type="button"
              @click="removeImage(index)"
              class="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-bl-md cursor-pointer p-button p-button-sm p-button-danger"
            >
              <i class="pi pi-times text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Save Button -->
    <div class="flex justify-content-end my-4">
      <Button
        label="Save Game"
        severity="success"
        class="w-40 btn-theme"
        @click="SaveGame"
      />
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required } from "@vuelidate/validators";
import axios from "axios";
const baseURL = process.env.VUE_APP_API_URL;

export default {
  name: "GameManagement",
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      categories: [],
      vmodel: {
        category: "",
        name: "",
        description: "",
        images: [],
        pricePerHour: null,
        pricePerHourWeekend: null,
      },
      gameId: null,
    };
  },
  validations() {
    return {
      vmodel: {
        name: { required },
        category: { required },
        images: {
          required: (value) =>
            value.length > 0 || "Please upload at least one image",
        },
        pricePerHour: { required },
        pricePerHourWeekend: { required },
      },
    };
  },
  methods: {
    async getCategory() {
      try {
        const response = await APIService.get("category/get");
        if (Array.isArray(response.data.data)) {
          this.categories = response.data.data.map((category) => ({
            id: category._id || category.id,
            name: category.name,
          }));
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    },

    async getGameById(id) {
      try {
        const response = await APIService.get(`game/get/${id}`);
        if (response.data.success) {
          const game = response.data.data;
          this.gameId = game._id;

          // Update vmodel
          this.vmodel.name = game.name;
          this.vmodel.description = game.description;

          // Map category correctly: store only _id for saving, keep name if needed
          this.vmodel.category = game.category?._id || null;

          // Map images: use name or URL if exists
          this.vmodel.images = game.images.map((img) => ({
            name: img.name || "",
            path: img.path || "",
          }));

          // Update price: response has 'price', not pricePerHour
          this.vmodel.pricePerHour = game.price || null;
          this.vmodel.pricePerHourWeekend = game.weekend_price || null;
        }
      } catch (error) {
        console.error("Error fetching game details:", error);
      }
    },

    handleMultipleImageUpload(event) {
      const files = event.target.files;
      for (let file of files) {
        const formData = new FormData();
        formData.append("image", file);

        axios
          .post(`${baseURL}general/upload-image`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
          .then((response) => {
            this.vmodel.images.push({
              name: response.data.name, 
              path: response.data.url,
            });
          })
          .catch((error) => console.error("Image upload error:", error));
      }

      event.target.value = null;
    },

    removeImage(idx) {
      this.vmodel.images.splice(idx, 1);
    },

    BackToGameList() {
      this.$router.push({ name: "GameList" });
      window.scrollTo(0, 0);
    },

    async SaveGame() {
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please correct the validation errors",
          life: 3000,
        });
        window.scrollTo(0, 0);
        return false;
      }

      const payload = {
        name: this.vmodel.name,
        description: this.vmodel.description,
        images: this.vmodel.images.map((img) => ({
          name: img.name,
          path: img.path || "",
        })),
        category: this.vmodel.category,
        price: this.vmodel.pricePerHour,
        weekend_price: this.vmodel.pricePerHourWeekend,
      };


      try {
        let response;
        if (this.gameId) {
          response = await APIService.put(`game/${this.gameId}`, payload);
        } else {
          response = await APIService.post("game/create", payload);
        }

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data.message,
            life: 3000,
          });
          this.$router.push({ name: "GameList" });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error saving game:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "An error occurred while saving the game",
          life: 3000,
        });
      }
    },
  },

  mounted() {
    this.getCategory();
    const id = this.$route.params.id;
    if (id) this.getGameById(id);
  },
};
</script>

<style scoped>
.btn-theme {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

.back-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #000000 !important;
  border: none !important;
  height: 40px;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
}
</style>
