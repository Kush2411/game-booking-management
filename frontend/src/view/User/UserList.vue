<template>
  <div class="main-container">
    <div class="header-title">
      <h2>User</h2>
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
            @input="filterUser"
            placeholder="Search"
          />
        </InputGroup>
      </div>
      <div class="undo-add-btn">
        <div v-if="showUndoButton" class="undo-container mb-2">
          <Button
            label="Undo Delete"
            class="undo-btn"
            @click="undoDeleteUser(deletedUserId)"
          />
        </div>
        <div>
          <Button @click="AddCategory" class="add-category-btn"
            >Add User</Button
          >
        </div>
      </div>
    </div>
    <div class="table-container">
      <DataTable
        :value="filteredUsers"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="firstName" header="First Name"></Column>
        <Column field="lastName" header="Last Name"></Column>
        <Column field="email" header="Email"></Column>
        <Column field="phone" header="Phone"></Column>
        <Column field="action" header="Actions">
          <template #body="slotProps">
            <div style="display: flex">
              <Button
                icon="pi pi-pen-to-square"
                class="edit-btn mr-2"
                @click="editUser(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                class="delete-btn"
                @click="deleteUser(slotProps.data)"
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
    </div>
    <Dialog
      v-model:visible="showAddCategory"
      modal
      :header="dialogHeader"
      :style="{ width: '90%', maxWidth: '425px' }"
      class="login-dialog"
    >
      <div class="dialog-content-wrapper">
        <div class="dialog-form">
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">First Name</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Enter FirstName"
                v-model="vmodel.firstName"
                PropName="FirstName"
                :validation="v$.vmodel.firstName"
              />
            </div>
          </div>
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Last Name</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Enter lastName"
                v-model="vmodel.lastName"
                PropName="LastName"
                :validation="v$.vmodel.lastName"
              />
            </div>
          </div>
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Email</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Enter email"
                v-model="vmodel.email"
                PropName="email"
                :validation="v$.vmodel.email"
              />
            </div>
          </div>
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Phone Number</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Enter phone"
                v-model="vmodel.phone"
                PropName="Phone"
                :validation="v$.vmodel.phone"
              />
            </div>
          </div>
          <div v-if="!isEditing" class="field-wrapper enter-category">
            <div>
              <label class="form-label">Password</label>
            </div>
            <div class="card">
              <InputRequiredText
                placeholder="Enter Password"
                v-model="vmodel.password"
                PropName="Password"
                :validation="v$.vmodel.password"
              />
            </div>
          </div>
          <Button
            v-if="isEditing"
            type="submit"
            class="save-category dialog-button"
            @click="UpdateUser(currentCategoryId)"
          >
            Update User
          </Button>
          <Button
            v-else
            type="submit"
            class="save-category dialog-button"
            @click="SaveCategory"
          >
            Add User
          </Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required, email } from "@vuelidate/validators";

export default {
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      searchQuery: "",
      showAddCategory: false,
      categoryList: [],
      filteredUsers: [],
      vmodel: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
      },
      dialogHeader: "Add User",
      dialogSubmit: "Save User",
      isEditing: false,
      currentCategoryId: null,
      deletedUsers: new Map(),
      undoTimeouts: new Map(),
      showUndoButton: false,
      deletedUserId: null,
    };
  },
  validations() {
    return {
      vmodel: {
        firstName: { required },
        lastName: { required },
        email: { required, email },
        phone: { required },
        ...(this.isEditing ? {} : { password: { required } }),
      },
    };
  },
  created() {
    this.getUser();
    this.filterUser();
  },
  methods: {
    filterUser() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredUsers = [...(this.userList || [])]; // Safe spread with fallback
        return;
      }

      this.filteredUsers = (this.userList || []).filter((user) =>
        ["firstName", "lastName", "email", "phone"].some((field) =>
          (user[field] || "").toLowerCase().includes(query)
        )
      );
    },
    AddCategory() {
      this.dialogHeader = "Add User";
      this.isEditing = false;
      this.currentCategoryId = null;
      this.vmodel.firstName = "";
      this.vmodel.lastName = "";
      this.vmodel.email = "";
      this.vmodel.phone = "";
      this.vmodel.password = "";
      this.showAddCategory = true;
    },
    editUser(category) {
      this.dialogHeader = "Edit User";
      this.isEditing = true;
      this.currentCategoryId = category._id;
      this.getUserById(category._id);
      this.showAddCategory = true;
    },
    async deleteUser(user) {
      const payload = { active: false };
      try {
        const response = await APIService.put(`user/${user._id}`, payload);
        if (response.data.success) {
          // store deleted user
          this.deletedUsers.set(user._id, { ...user });
          this.deletedUserId = user._id;
          this.showUndoButton = true;

          // toast message
          const toastId = Date.now();
          this.$toast.add({
            severity: "warn",
            summary: "User Deleted",
            detail: "User has been deleted. Use the Undo button to restore.",
            life: 20000,
          });

          // set timeout to auto clear undo
          const timeoutId = setTimeout(() => {
            this.showUndoButton = false;
            this.deletedUsers.delete(user._id);
            this.undoTimeouts.delete(user._id);
            this.deletedUserId = null;
            this.$toast.remove(toastId);
          }, 20000);

          this.undoTimeouts.set(user._id, timeoutId);

          await this.getUser();
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to delete user",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: error.response?.data?.message || "An error occurred",
          life: 3000,
        });
        console.error("Error deleting user:", error);
      }
    },

    async undoDeleteUser(userId) {
      try {
        const user = this.deletedUsers.get(userId);
        if (!user) return;

        // clear timeout
        const timeoutId = this.undoTimeouts.get(userId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          this.undoTimeouts.delete(userId);
        }

        // restore user
        const payload = { active: true };
        const response = await APIService.put(`user/${userId}`, payload);

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "User restored successfully",
            life: 3000,
          });
          this.deletedUsers.delete(userId);
          this.showUndoButton = false;
          this.deletedUserId = null;
          await this.getUser();
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Undo Failed",
            detail: response.data?.message || "Failed to restore user",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error in undoDeleteUser:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to undo delete. Please try again.",
          life: 3000,
        });
      }
    },
    async getUserById(id) {
      try {
        const response = await APIService.get(`user/get/${id}`);
        if (response.data.success === true && response.data.data) {
          const user = response.data.data;
          this.vmodel.firstName = user.firstName;
          this.vmodel.lastName = user.lastName;
          this.vmodel.email = user.email;
          this.vmodel.phone = user.phone;
          this.vmodel.points = user.points;
          this.vmodel.comments = user.comments;
          this.vmodel.role = user.role;
          this.vmodel.gender = user.gender;
          this.vmodel.password = ""; // Clear password field for edit
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Failed to fetch user details",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching user details",
          life: 3000,
        });
        console.error("Error fetching user details:", error);
      }
    },
    async SaveCategory() {
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        const errors = this.v$.vmodel.$errors
          .map((err) => err.$property)
          .join(", ");
        this.$toast.add({
          severity: "error",
          summary: "Validation Error",
          detail: `Please correct the following fields: ${errors}`,
          life: 3000,
        });
        return;
      }

      const payload = {
        firstName: this.vmodel.firstName,
        lastName: this.vmodel.lastName,
        email: this.vmodel.email,
        phone: this.vmodel.phone,
        password: this.vmodel.password,
        role: "user",
        isadmin: true,
      };

      this.submitted = true;
      try {
        const response = await APIService.post("user/usercreate", payload);

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Registration Successful",
            detail: response.data?.message || "You can now log in!",
            life: 3000,
          });
          this.showAddCategory = false;
          this.$router.push({ name: "UserList" });
          this.getUser();
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Registration Failed",
            detail: response.data?.message || "Something went wrong",
            life: 3000,
          });
        }
      } finally {
        this.submitted = false;
      }
    },
    async UpdateUser(id) {
      console.log("UpdateUser ID:", id);
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        const errors = this.v$.vmodel.$errors
          .map((err) => err.$property)
          .join(", ");
        this.$toast.add({
          severity: "error",
          summary: "Validation Error",
          detail: `Please correct the following fields: ${errors}`,
          life: 3000,
        });
        return;
      }

      const payload = {
        firstName: this.vmodel.firstName,
        lastName: this.vmodel.lastName,
        email: this.vmodel.email,
        phone: this.vmodel.phone,
      };

      this.submitted = true;
      try {
        const response = await APIService.put(`user/${id}`, payload);

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Update Successful",
            detail: response.data?.message || "User updated successfully!",
            life: 3000,
          });

          this.showAddCategory = false;
          this.getUser(); // Refresh the user list
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Update Failed",
            detail: response.data?.message || "Something went wrong",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while updating user",
          life: 3000,
        });
        console.error("Error updating user:", error);
      } finally {
        this.submitted = false;
      }
    },

    async getUser() {
      try {
        const response = await APIService.get(`user/get`);
        console.log(response, "response");

        if (Array.isArray(response.data.data)) {
          this.userList = response.data.data.map((user, index) => ({
            ...user,
            index,
          }));
          this.filteredUsers = this.userList;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch users",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching users",
          life: 3000,
        });
        console.error("Error fetching users:", error);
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
