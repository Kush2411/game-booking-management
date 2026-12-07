<template>
  <div class="main-container">
    <div class="header-title mb-2">
      <h2>Gallery List</h2>
      <Button @click="AddGallery" class="add-gallery-btn">Add Gallery</Button>
    </div>

    <div class="table-container">
      <DataTable
        :value="filteredGallery"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column header="Image">
          <template #body="slotProps">
            <img
              v-if="slotProps.data.image"
              :src="slotProps.data.image"
              alt="Gallery Image"
              class="gallery-thumbnail"
            />
            <span v-else>-</span>
          </template>
        </Column>
        <Column header="Status">
          <template #body="slotProps">
            <InputSwitch
              v-model="slotProps.data.status"
              @change="updateStatus(slotProps.data)"
            />
          </template>
        </Column>

        <Column header="Actions">
          <template #body="slotProps">
            <div style="display: flex">
              <Button
                icon="pi pi-pen-to-square"
                class="edit-btn mr-2"
                @click="editGallery(slotProps.data._id)"
              />
              <Button
                icon="pi pi-trash"
                class="delete-btn"
                @click="deleteGallery(slotProps.data)"
              />
            </div>
          </template>
        </Column>

        <template #empty>
          <div style="text-align: center; padding: 1rem; color: #666">
            No data found
          </div>
        </template>
      </DataTable>

      <Dialog
        v-model:visible="showAddGallery"
        modal
        :header="dialogHeader"
        :style="{ width: '90%', maxWidth: '425px' }"
        class="login-dialog"
      >
        <div class="dialog-content-wrapper">
          <div class="dialog-form">
            <div class="my-3">
              <label class="block mb-1 font-medium">
                Upload Image <span class="text-red-500">*</span>
              </label>
              <div class="flex flex-wrap gap-3">
                <label
                  v-if="!vmodel.image"
                  for="gallery-image-upload"
                  class="p-5 flex items-center justify-center border border-1 border-gray-300 rounded-md cursor-pointer transition-colors hover:border-primary"
                  style="height: 5.5rem; width: 5.5rem"
                >
                  <i class="pi pi-plus text-xl"></i>
                  <input
                    id="gallery-image-upload"
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/svg+xml"
                    class="hidden"
                    @change="handleImageUpload"
                  />
                </label>

                <div v-if="vmodel.image" class="relative group">
                  <div
                    class="w-24 h-24 rounded-md overflow-hidden border border-gray-300 shadow-sm flex items-center justify-center bg-gray-100"
                  >
                    <img
                      :src="vmodel.image"
                      alt="Uploaded"
                      class="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    @click="removeImage"
                    class="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-bl-md cursor-pointer"
                  >
                    <i class="pi pi-times text-xs"></i>
                  </button>
                </div>
              </div>
              <div v-if="imageError" class="text-red-500 text-sm mt-1">
                {{ imageError }}
              </div>
            </div>

            <Button
              type="submit"
              class="save-gallery dialog-button"
              @click="SaveGallery"
              :disabled="isLoading"
            >
              <span v-if="!isLoading">{{ dialogSubmit }}</span>
              <i v-else class="pi pi-spin pi-spinner mr-2"></i>
              <span v-if="isLoading">Processing...</span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import InputSwitch from "primevue/inputswitch";
import APIService from "@/services/api.service";

const baseURL = process.env.VUE_APP_API_URL;

export default {
  components: { InputSwitch },
  data() {
    return {
      galleryList: [],
      filteredGallery: [],
      isEditing: false,
      showAddGallery: false,
      dialogHeader: "Add Gallery",
      dialogSubmit: "Save Gallery",
      vmodel: { image: null },
      imageError: "",
      uploadFile: null,
      currentGalleryId: null,
      isLoading: false,
    };
  },
  created() {
    this.getGallery();
  },
  methods: {
    AddGallery() {
      this.dialogHeader = "Add Gallery";
      this.dialogSubmit = "Save Gallery";
      this.isEditing = false;
      this.currentGalleryId = null;
      this.vmodel.image = null;
      this.uploadFile = null;
      this.showAddGallery = true;
    },

    async editGallery(id) {
      this.dialogHeader = "Edit Gallery";
      this.dialogSubmit = "Update Gallery";
      this.isEditing = true;
      this.currentGalleryId = id;
      await this.getGalleryById(id);
      this.showAddGallery = true;
    },

    async getGalleryById(id) {
      try {
        const response = await APIService.get(`gallery/get/${id}`);
        if (response.data.success) {
          this.vmodel.image = response.data.data.image;
        }
      } catch (error) {
        console.error("Error fetching gallery:", error);
      }
    },

    async getGallery() {
      try {
        const response = await APIService.get("gallery/get");
        if (Array.isArray(response.data.data)) {
          this.galleryList = response.data.data;
          this.filteredGallery = [...this.galleryList];
        }
      } catch (error) {
        console.error(error);
      }
    },

    async deleteGallery(gallery) {
      try {
        const response = await APIService.put(`gallery/${gallery._id}`, {
          active: false,
        });
        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: "Gallery deleted successfully",
            life: 3000,
          });
          await this.getGallery();
        }
      } catch (error) {
        console.error("Error deleting gallery:", error);
      }
    },

    handleImageUpload(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.vmodel.image = e.target.result;
        };
        reader.readAsDataURL(file);
        this.uploadFile = file;
      }
    },

    removeImage() {
      this.vmodel.image = null;
      this.uploadFile = null;
    },

    async SaveGallery() {
      this.imageError = "";

      if (!this.vmodel.image) {
        this.imageError = "Please select an image";
        return; 
      }

      this.isLoading = true;
      try {
        let imagePath = this.vmodel.image;

        if (this.uploadFile) {
          const formData = new FormData();
          formData.append("image", this.uploadFile);

          const uploadRes = await axios.post(
            `${baseURL}general/upload-image`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );

          if (uploadRes.data && uploadRes.data.name) {
            imagePath = uploadRes.data.name;
          } else {
            throw new Error("Image upload failed");
          }
        }

        const payload = { image: imagePath };
        let response;

        if (this.isEditing) {
          response = await APIService.put(
            `gallery/${this.currentGalleryId}`,
            payload
          );
        } else {
          response = await APIService.post("gallery/create", payload);
        }

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: this.isEditing
              ? "Gallery updated successfully"
              : "Gallery added successfully",
            life: 3000,
          });
          this.showAddGallery = false;
          this.getGallery();
        }
      } catch (error) {
        console.error("Save gallery error:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to save gallery",
          life: 3000,
        });
      } finally {
        this.isLoading = false;
      }
    },

    async updateStatus(gallery) {
      try {
        const response = await APIService.put(`gallery/${gallery._id}`, {
          status: gallery.status,
        });
        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: `Gallery ${
              gallery.status ? "activated" : "deactivated"
            } successfully`,
            life: 3000,
          });
          await this.getGallery();
        }
      } catch (error) {
        console.error("Error updating status:", error);
      }
    },
  },
};
</script>

<style scoped>
.header-title {
  display: flex;
  justify-content: space-between;
}
.save-gallery {
  background-color: #e50914 !important;
  border: none !important;
}
.dialog-button {
  width: 100%;
  margin-top: 16px;
}
.gallery-thumbnail {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #ddd;
}
.edit-btn {
  background-color: #10c55b !important;
  border: none;
}
.delete-btn {
  background-color: #e50914 !important;
  border: none;
}
</style>
