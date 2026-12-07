<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Membership List</h2>
    </div>
    <div class="status-bar">
      <!-- <div class="mb-3 col-12 md:col-4 sm:col-4" style="padding: 0">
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
      </div> -->

      <div class="my-2">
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
            @input="filterMemberships"
            placeholder="Search"
          />
        </InputGroup>
      </div>
      <div>
        <Button @click="AddMembership" class="add-category-btn"
          >Add Membership</Button
        >
      </div>
    </div>
    <div class="table-container">
      <DataTable
        :value="filteredMemberships"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="title" header="Title"></Column>
        <Column header="Old Price">
          <template #body="slotProps">
            {{ slotProps.data.price ?? "-" }}
          </template>
        </Column>

        <Column header="New Price">
          <template #body="slotProps">
           {{ slotProps.data.discount ?? "-" }}
          </template>
        </Column>
        <Column field="action" header="Actions">
          <template #body="slotProps">
            <div style="display: flex; gap: 10px">
              <Button
                icon="pi pi-pen-to-square"
                class="edit-btn"
                @click="editMembership(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                class="delete-btn"
                @click="deleteMembership(slotProps.data)"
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
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      MembershipList: [],
      filteredMemberships: [],
      searchQuery: "",
    };
  },
  created() {
    this.getMembership();
  },
  methods: {
    AddMembership() {
      this.$router.push({ name: "MembershipAdd" });
      window.scrollTo(0, 0);
    },
    editMembership(membership) {
      this.$router.push({
        name: "MembershipEdit",
        params: { id: membership._id },
      });
      window.scrollTo(0, 0);
    },
    async deleteMembership(membership) {
      const membershipStatus = !membership.active;
      const payload = {
        active: membershipStatus,
      };
      try {
        const response = await APIService.put(
          `membership/${membership._id}`,
          payload
        );
        if (response.data.success && response.data.success === true) {
          this.getMembership();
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
        console.error("Error during membership status update:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the membership status. Please try again.",
          life: 3000,
        });
      }
    },
    async updateStatus(membership) {
      const membershipStatus = !membership.status;
      const payload = {
        status: membershipStatus,
      };
      try {
        const response = await APIService.put(
          `membership/${membership._id}`,
          payload
        );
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
        console.error("Error during membership status update:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the membership status. Please try again.",
          life: 3000,
        });
      }
    },
    async getMembership() {
      try {
        const response = await APIService.get("membership/get");

        if (Array.isArray(response.data.data)) {
          this.MembershipList = response.data.data.map((membership, index) => ({
            ...membership,
            index,
          }));
          this.filteredMemberships = this.MembershipList;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch memberships",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching memberships",
          life: 3000,
        });
        console.error("Error fetching membership details:", error);
      }
    },
    filterMemberships() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredMemberships = [...this.MembershipList];
        return;
      }

      this.filteredMemberships = this.MembershipList.filter(
        (membership) =>
          (membership.title || "").toLowerCase().includes(query) ||
          (membership.price || "").toLowerCase().includes(query) ||
          (membership.discount || "").toLowerCase().includes(query)
      );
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
