<template>
  <div class="booking-container">
    <div class="header headrborder mb-3">
      <h1 class="title mb-2">My Profile</h1>
    </div>

    <div class="content">
      <div v-if="userData.firstName || userData.lastName || userData.phone">
        <p><strong>First Name:</strong> {{ userData.firstName }}</p>
        <p><strong>Last Name:</strong> {{ userData.lastName }}</p>
        <p><strong>Phone:</strong> {{ userData.phone }}</p>
      </div>
      <div v-else>
        <p class="no-bookings">Loading user info...</p>
      </div>
    </div>

    <div class="header headrborder my-3">
      <h1 class="title mb-2">Edit Profile</h1>
    </div>

    <div class="form">
      <div class="grid mt-3">
        <!-- Row 1 -->
        <div class="col-12 md:col-6 form-field">
          <label for="firstName" class="block mb-2 font-medium"
            >First Name</label
          >
          <InputText
            v-model="form.firstName"
            id="firstName"
            type="text"
            placeholder="First Name"
            :class="{ 'p-invalid': v$.form.firstName.$error }"
            class="w-full"
          />
          <span
            v-if="
              v$.form.firstName.$error && v$.form.firstName.required.$invalid
            "
            class="p-error mt-2 ml-1"
          >
            {{
              v$.form.firstName.required.$message.replace("Value", "First Name")
            }}
          </span>
        </div>

        <div class="col-12 md:col-6 form-field">
          <label for="lastName" class="block mb-2 font-medium">Last Name</label>
          <InputText
            v-model="form.lastName"
            id="lastName"
            type="text"
            placeholder="Last Name"
            :class="{ 'p-invalid': v$.form.lastName.$error }"
            class="w-full"
          />
          <span
            v-if="v$.form.lastName.$error && v$.form.lastName.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{
              v$.form.lastName.required.$message.replace("Value", "Last Name")
            }}
          </span>
        </div>

        <!-- Row 2 -->
        <div class="col-12 md:col-6 form-field">
          <label for="email" class="block mb-2 font-medium">Email</label>
          <InputText
            v-model="form.email"
            id="email"
            type="email"
            placeholder="Email"
            :class="{ 'p-invalid': v$.form.email.$error }"
            class="w-full"
            readonly
          />
          <span
            v-if="v$.form.email.$error && v$.form.email.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{ v$.form.email.required.$message.replace("Value", "Email") }}
          </span>
          <span
            v-else-if="v$.form.email.$error && v$.form.email.email.$invalid"
            class="p-error mt-2 ml-1"
          >
            Please enter a valid email address
          </span>
        </div>

        <div class="col-12 md:col-6 form-field">
          <label for="phone" class="block mb-2 font-medium"
            >Mobile Number</label
          >
          <InputText
            v-model="form.phone"
            id="phone"
            type="text"
            placeholder="Mobile Number"
            :class="{ 'p-invalid': v$.form.phone.$error }"
            class="w-full"
          />
          <span
            v-if="v$.form.phone.$error && v$.form.phone.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{
              v$.form.phone.required.$message.replace("Value", "Mobile Number")
            }}
          </span>
        </div>
      </div>

      <!-- Save Button (Full Width) -->
      <div class="col-12 mt-1">
        <div class="flex justify-content-start mt-2">
          <Button
            label="Save"
            severity="success"
            class="w-40 btn-theme"
            @click="updateProfile"
            :loading="isSaving"
          />
        </div>
      </div>
    </div>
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
      userData: {},
      form: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      isSaving: false,
    };
  },
  validations() {
    return {
      form: {
        firstName: { required },
        lastName: { required },
        email: { required, email },
        phone: { required },
      },
    };
  },
  created() {
    this.fetchUserData();
  },
  methods: {
    async fetchUserData() {
      const userId = this.$store.state.userInfo.id;
      try {
        const response = await APIService.get(`user/get/${userId}`);

        if (response.data.success) {
          const user = response.data.data;

          // keep API response in userData
          this.userData = { ...user };

          // also set form for editing
          this.form.firstName = user.firstName;
          this.form.lastName = user.lastName;
          this.form.email = user.email;
          this.form.phone = user.phone;
        } else {
          this.userData = {};
          this.form = { firstName: "", lastName: "", email: "", phone: "" };
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch user data",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        this.userData = {};
        this.form = { firstName: "", lastName: "", email: "", phone: "" };
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching user data",
          life: 3000,
        });
      }
    },
    async updateProfile() {
      this.v$.form.$touch();
      if (this.v$.form.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please correct the validation errors",
          life: 3000,
        });
        return;
      }

      const userId = this.$store.state.userInfo.id; // Get user ID from Vuex store
      this.isSaving = true;
      try {
        const response = await APIService.put(`user/${userId}`, {
          firstName: this.form.firstName,
          lastName: this.form.lastName,
          email: this.form.email,
          phone: this.form.phone,
        });

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: "Profile updated successfully!",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to update profile",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error updating profile:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while updating profile",
          life: 3000,
        });
      } finally {
        this.isSaving = false;
      }
    },
  },
};
</script>
<style scoped>
.booking-container {
  color: white;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}
.title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: white;
}
.book-slot-btn {
  background-color: #e50914;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}
.book-slot-btn:hover {
  background-color: #e50914 !important;
  border-color: #e50914 !important;
}
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 48px;
}
.tab-btn {
  background-color: transparent;
  color: #9ca3af;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.tab-btn:hover {
  background-color: #e50914 !important;
  border-color: #e50914 !important;
}
.tab-btn.active {
  background-color: #e50914;
  color: white;
}
.tab-btn:hover:not(.active) {
  color: white;
  background-color: rgba(124, 58, 237, 0.1);
}
.content {
  display: flex;
  justify-content: start;
  align-items: center;
  /* min-height: 200px; */
}
.no-bookings {
  color: #9ca3af;
  font-size: 16px;
  margin: 0;
}
.btn-theme {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

.headrborder{
  border-bottom: 1px solid #444; 
}
</style>
