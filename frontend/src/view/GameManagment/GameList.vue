<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Games List</h2>
    </div>
    <div class="status-bar">
      <div class="mb-3 col-12 md:col-4 sm:col-4" style="padding: 0">
        <DropDownRequire
          id="myDropdown"
          v-model="category"
          :options="categories"
          option-label="name"
          option-value="id"
          placeholder="Select a Category"
          PropName="Category"
          class="w-full"
        />
      </div>
      <div>
        <Button @click="AddGame" class="add-category-btn">Add Game</Button>
      </div>
    </div>
    <div class="table-container">
      <DataTable
        :value="filteredGames"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="name" header="Game Name"></Column>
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
            <div style="display: flex; gap: 10px">
              <Button
                icon="pi pi-pen-to-square"
                class="edit-btn"
                @click="editGame(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                class="delete-btn"
                @click="deleteGame(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      gameList: [],
      gameName: "",
      currentCategoryId: null,
      category: "",
      categories: [],
    };
  },
  computed: {
    filteredGames() {
      if (!this.category) {
        return this.gameList;
      }
      return this.gameList.filter(
        (game) => game.category._id === this.category
      );
    },
  },
  created() {
    this.getGame();
    this.getCategory();
  },
  methods: {
    AddGame() {
      this.$router.push({ name: "GameManagement" });
      window.scrollTo(0, 0);
    },
    async getCategory() {
      try {
        const response = await APIService.get("category/get");
        if (Array.isArray(response.data.data)) {
          this.categories = response.data.data.map((category) => ({
            id: category._id || category.id,
            name: category.name,
          }));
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
      }
    },
    editGame(game) {
      this.$router.push({
        name: "GameManagementEdit",
        params: { id: game._id },
      });
      window.scrollTo(0, 0);
    },
    async deleteGame(game) {
      const gameStatus = !game.active;
      const payload = {
        active: gameStatus,
      };
      try {
        const response = await APIService.put(`game/${game._id}`, payload);
        if (response.data.success && response.data.success === true) {
          this.getGame();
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
        console.error("Error during game status update:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the game status. Please try again.",
          life: 3000,
        });
      }
    },
    async updateStatus(game) {
      const gameStatus = !game.status;
      const payload = {
        status: gameStatus,
      };
      try {
        const response = await APIService.put(`game/${game._id}`, payload);
        if (response.data.success && response.data.success === true) {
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
        console.error("Error during game status update:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the game status. Please try again.",
          life: 3000,
        });
      }
    },
    async getGame() {
      try {
        const response = await APIService.get("game/get");

        if (Array.isArray(response.data.data)) {
          // Store response.data directly as an array
          this.gameList = response.data.data.map((game, index) => ({
            ...game,
            index, // Add numeric index for DataTable
          }));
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
        console.error("Error fetching game details:", error);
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
</style>
