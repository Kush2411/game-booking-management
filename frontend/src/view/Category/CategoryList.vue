<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Category</h2>
    </div>
    <div class="status-bar">
      <div class="mb-2">
        <InputGroup class="search-group">
          <InputGroupAddon>
            <Button
              icon="pi pi-search"
              severity="secondary"
              variant="text"
              class="search-btn"
            />
          </InputGroupAddon>
          <InputText
            v-model="searchQuery"
            @input="filterCategory"
            placeholder="Search"
          />
        </InputGroup>
      </div>
      <div class="undo-add-btn">
        <div v-if="showUndoButton" class="undo-container mb-2">
          <Button
            label="Undo Delete"
            class="undo-btn"
            @click="undoDeleteCategory(deletedCategoryId)"
          />
        </div>
        <div>
          <Button @click="AddCategory" class="add-category-btn"
            >Add Category</Button
          >
        </div>
      </div>
    </div>
    <div class="table-container">
      <DataTable
        :value="filteredCategories"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="name" header="Category Name"></Column>
         <Column field="cat_person" header="Person No"></Column>
        <Column field="action" header="Status">
          <template #body="slotProps">
            <div style="display: flex">
              <ToggleSwitch
                v-model="slotProps.data.status"
                @input="updateStatus(slotProps.data)"
              />
            </div>
          </template>
        </Column>
        <Column field="action" header="Actions">
          <template #body="slotProps">
            <div style="display: flex">
              <Button
                icon="pi pi-pen-to-square"
                class="edit-btn mr-2"
                @click="editCategory(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                class="delete-btn"
                @click="deleteCategory(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
    <Dialog
      v-model:visible="showAddCategory"
      modal
      :header="dialogHeader"
      :style="{ width: '90%', maxWidth: '425px' }"
      class="login-dialog"
    >
      <div class="dialog-content-wrapper">
        <!-- <p class="dialog-description">Enter Basic Detail</p> -->
        <div class="dialog-form">
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Category Name</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Category Name"
                v-model="vmodel.categoryName"
                :validation="v$.vmodel.categoryName"
                PropName="Name"
              />
            </div>
          </div>
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">No of Person</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="No of Person"
                v-model="vmodel.cat_person"
                :validation="v$.vmodel.cat_person"
                PropName="No of Person"
              />
            </div>
          </div>
          <div class="field-wrapper enter-description mt-2">
            <div>
              <label class="form-label">Description</label>
            </div>
            <div class="card">
              <InputRequiredTextArea
                placeholder="Description"
                v-model="vmodel.description"
                :validation="v$.vmodel.description"
                PropName="Description"
                class="mb-2 w-full"
                style="display: "
              />
            </div>
          </div>
          <Button
            type="submit"
            class="save-category dialog-button"
            @click="SaveCategory"
          >
            {{ dialogSubmit }}
          </Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required } from "@vuelidate/validators";

export default {
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      searchQuery: "",
      showAddCategory: false,
      categoryList: [],
      filteredCategories: [],
      vmodel: {
        categoryName: "",
        description: "",
        cat_person: "",
      },
      dialogHeader: "Add Category",
      dialogSubmit: "Save Category",
      isEditing: false,
      currentCategoryId: null,
      deletedCategories: new Map(),
      undoTimeouts: new Map(),
      showUndoButton: false,
      deletedCategoryId: null,
    };
  },
  validations() {
    return {
      vmodel: {
        categoryName: { required },
        description: { required },
        cat_person: { required },
      },
    };
  },
  created() {
    this.getCategory();
    this.filterCategory();
  },
  methods: {
    AddCategory() {
      this.dialogHeader = "Add Category";
      this.dialogSubmit = "Save Category";
      this.isEditing = false;
      this.currentCategoryId = null;
      this.vmodel.categoryName = "";
      this.vmodel.description = "";
      this.vmodel.cat_person = "";
      this.showAddCategory = true;
    },
    editCategory(category) {
      this.dialogHeader = "Edit Category";
      this.dialogSubmit = "Update Category";
      this.isEditing = true;
      this.currentCategoryId = category._id;
      this.getCategoryById(category._id);
      this.showAddCategory = true;
    },
    async getCategoryById(id) {
      try {
        const response = await APIService.get(`category/get/${id}`);
        if (response.data.success && response.data.success === true) {
          const cat = response.data.data;
          this.vmodel.categoryName = cat.name;
          this.vmodel.description = cat.description;
          this.vmodel.cat_person = cat.cat_person;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Failed to fetch category details",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching category details",
          life: 3000,
        });
        console.error("Error fetching category details:", error);
      }
    },
    SaveCategory() {
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please correct the validation",
          life: 3000,
        });
        window.scrollTo(0, 0);
        return false;
      }
      const payload = {
        name: this.vmodel.categoryName,
        description: this.vmodel.description,
        cat_person: this.vmodel.cat_person,
      };

      let apiCall;
      if (this.isEditing) {
        apiCall = APIService.put(`category/${this.currentCategoryId}`, payload);
      } else {
        apiCall = APIService.post("category/create", payload);
      }

      apiCall
        .then((response) => {
          if (response.data.success && response.data.success === true) {
            this.$toast.add({
              severity: "success",
              summary: "Success",
              detail: response.data.message,
              life: 3000,
            });
            this.getCategory();
          } else {
            this.$toast.add({
              severity: "error",
              summary: "Error",
              detail: response.data.message,
              life: 3000,
            });
          }
        })
        .catch((error) => {
          console.error("Error during operation:", error);
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: "An error occurred. Please try again.",
            life: 3000,
          });
        });
      this.showAddCategory = false;
      this.vmodel.categoryName = "";
      this.vmodel.description = "";
      this.vmodel.cat_person = "";
    },
    filterCategory() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredCategories = [...this.categoryList];
        return;
      }

      this.filteredCategories = this.categoryList.filter((category) =>
        (category.name || "").toLowerCase().includes(query)
      );
    },
    async getCategory() {
      try {
        const response = await APIService.get("category/get");

        if (Array.isArray(response.data.data)) {
          // Store response.data directly as an array
          this.categoryList = response.data.data.map((category, index) => ({
            ...category,
            index, // Add numeric index for DataTable
          }));
          this.filteredCategories = this.categoryList; // Keep filteredCategories as array
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch categories",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching categories",
          life: 3000,
        });
        console.error("Error fetching category details:", error);
      }
    },
    // async deleteCategory(category) {
    //   const payload = {
    //     active: false,
    //   };
    //   try {
    //     const response = await APIService.put(
    //       `category/${category._id}`,
    //       payload
    //     );
    //     if (response.data.success && response.data.success === true) {
    //       this.$toast.add({
    //         severity: "success",
    //         summary: "Success",
    //         detail: "Category deleted successfully",
    //         life: 3000,
    //       });
    //       await this.getCategory();
    //     } else {
    //       this.$toast.add({
    //         severity: "error",
    //         summary: "Error",
    //         detail: response.data?.message || "Failed to delete category",
    //         life: 3000,
    //       });
    //     }
    //   } catch (error) {
    //     this.$toast.add({
    //       severity: "error",
    //       summary: "Error",
    //       detail:
    //         error.response?.data?.message ||
    //         "An error occurred while deleting the category",
    //       life: 3000,
    //     });
    //     console.error("Error deleting category:", error);
    //   }
    // },
    async deleteCategory(category) {
      const payload = { active: false };
      try {
        const response = await APIService.put(
          `category/${category._id}`,
          payload
        );
        if (response.data.success) {
          // store deleted category
          this.deletedCategories.set(category._id, { ...category });
          this.deletedCategoryId = category._id;
          this.showUndoButton = true;

          // toast message
          const toastId = Date.now();
          this.$toast.add({
            severity: "warn",
            summary: "Category Deleted",
            detail: "You can undo this action.",
            life: 20000,
          });

          // auto clear after 20s
          const timeoutId = setTimeout(() => {
            this.showUndoButton = false;
            this.deletedCategories.delete(category._id);
            this.undoTimeouts.delete(category._id);
            this.deletedCategoryId = null;
            this.$toast.remove(toastId);
          }, 20000);

          this.undoTimeouts.set(category._id, timeoutId);

          await this.getCategory();
        }
      } catch (error) {
        console.error("Error deleting category:", error);
      }
    },

    // 👇 Undo delete
    async undoDeleteCategory(categoryId) {
      try {
        const category = this.deletedCategories.get(categoryId);
        if (!category) return;

        // clear timeout
        const timeoutId = this.undoTimeouts.get(categoryId);
        if (timeoutId) clearTimeout(timeoutId);

        // restore category
        const payload = { active: true };
        const response = await APIService.put(
          `category/${categoryId}`,
          payload
        );
        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "Category restored successfully",
            life: 3000,
          });
          this.deletedCategories.delete(categoryId);
          this.showUndoButton = false;
          this.deletedCategoryId = null;
          await this.getCategory();
        }
      } catch (error) {
        console.error("Error restoring category:", error);
      }
    },
    async updateStatus(category) {
      const categoryStatus = !category.status;
      const payload = {
        status: categoryStatus,
      };
      try {
        const response = await APIService.put(
          `category/${category._id}`,
          payload
        );
        if (response.data.success && response.data.success === true) {
          await this.getCategory();
          return response;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error during category status update:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the category status. Please try again.",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
.dialog-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-weight: 500;
}

.p-inputtext {
  width: 100%;
}

.add-category-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

:deep(.p-textarea) {
  width: 100% !important;
  resize: none !important;
  height: 6rem !important;
}

.search-btn {
  border: none;
}

.edit-btn {
  background-color: #10c55b !important;
  border: none;
}
.delete-btn {
  background-color: #e50914 !important;
  border: none;
}
.p-textarea:enabled:hover {
  border: 1px solid #e0e0df !important;
}
.p-textarea:enabled:focus {
  border: 1px solid #e0e0df !important;
}

.save-category {
  background-color: #e50914 !important;
  border: none !important;
}

.p-button:not(:disabled):hover {
  border: none;
}
.status-bar {
  display: flex;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 20px;
}
:deep(.p-datatable-header-cell) {
  background: #f8fafc !important;
}
:deep(.p-datatable-table) {
  border: 1px solid #e4e4e4;
}
.dialog-content-wrapper {
  padding: 10px;
}
.dialog-description {
  font-size: 16px;
  color: #000000;
  font-weight: 400;
  margin-bottom: 15px;
  text-align: center;
}
.dialog-form {
  display: grid;
  width: 100%;
  gap: 10px;
}
.field-wrapper {
  flex: 1 1 100%;
  min-width: 0;
}
.form-label {
  text-align: right;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}
.dialog-button {
  width: 100%;
  margin-top: 16px;
}
.enter-category,
.enter-description {
  display: flex;
  gap: 0.1rem;
  flex-direction: column;
}
.undo-btn {
  background-color: #f59e0b !important;
  border: none !important;
  color: #fff !important;
}
.undo-container {
  display: flex;
  align-items: center;
}
.undo-add-btn {
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>
