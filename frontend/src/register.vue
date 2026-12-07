<!-- eslint-disable vue/multi-word-component-names -->
<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="login-back">
    <div class="login-box">
      <h2 class="login-title">Create Your Account</h2>

      <div class="form">
        <!-- First Name -->
        <div class="form-field">
          <InputText
            v-model="vmodel.fname"
            id="fname"
            type="text"
            placeholder="First Name"
            :class="{ 'p-invalid': v$.vmodel.fname.$error }"
          />
          <span
            v-if="v$.vmodel.fname.$error && v$.vmodel.fname.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{
              v$.vmodel.fname.required.$message.replace("Value", "First Name")
            }}
          </span>
        </div>

        <!-- Last Name -->
        <div class="form-field">
          <InputText
            v-model="vmodel.lname"
            id="lname"
            type="text"
            placeholder="Last Name"
            :class="{ 'p-invalid': v$.vmodel.lname.$error }"
          />
          <span
            v-if="v$.vmodel.lname.$error && v$.vmodel.lname.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{
              v$.vmodel.lname.required.$message.replace("Value", "Last Name")
            }}
          </span>
        </div>

        <!-- Email -->
        <div class="form-field">
          <InputText
            v-model="vmodel.email"
            id="email"
            type="email"
            placeholder="Email"
            :class="{ 'p-invalid': v$.vmodel.email.$error }"
          />
          <span
            v-if="v$.vmodel.email.$error && v$.vmodel.email.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{ v$.vmodel.email.required.$message.replace("Value", "Email") }}
          </span>
          <span
            v-else-if="v$.vmodel.email.$error && v$.vmodel.email.email.$invalid"
            class="p-error mt-2 ml-1"
          >
            Please enter a valid email address
          </span>
        </div>
        <!-- Mobile -->
        <div class="form-field">
          <InputText
            v-model="vmodel.mobile"
            id="mobile"
            type="text"
            placeholder="Mobile Number"
            :class="{ 'p-invalid': v$.vmodel.mobile.$error }"
          />
          <span
            v-if="v$.vmodel.mobile.$error && v$.vmodel.mobile.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{
              v$.vmodel.mobile.required.$message.replace(
                "Value",
                "Mobile Number"
              )
            }}
          </span>
        </div>
        <!-- Password -->
        <div class="form-field password-field">
          <div class="password-wrapper">
            <InputText
              v-model="vmodel.password"
              id="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Password"
              :class="{ 'p-invalid': v$.vmodel.password.$error }"
              class="w-full"
            />
            <i
              :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"
              @click="togglePasswordVisibility"
              class="password-toggle-icon"
            ></i>
          </div>
          <span
            v-if="
              v$.vmodel.password.$error && v$.vmodel.password.required.$invalid
            "
            class="p-error mt-2"
          >
            {{
              v$.vmodel.password.required.$message.replace("Value", "Password")
            }}
          </span>
        </div>

        <!-- Register Button -->
        <Button
          label="Register"
          @click="register"
          :loading="submitted"
          class="w-full"
        />

        <!-- Already have account -->
        <div class="flex">
          <span>Already have an account? </span>
          <router-link to="/login" class="text-blue-300 ml-1">
            Login
          </router-link>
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
      vmodel: {
        fname: "",
        lname: "",
        mobile: "",
        email: "",
        password: "",
      },
      showPassword: false,
      showConfirmPassword: false,
      submitted: false,
    };
  },
  validations() {
    return {
      vmodel: {
        fname: { required },
        lname: { required },
        email: { required, email },
        mobile: { required },
        password: { required },
      },
    };
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    toggleConfirmPasswordVisibility() {
      this.showConfirmPassword = !this.showConfirmPassword;
    },
    async register() {
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please correct the validation errors",
          life: 3000,
        });
        return;
      }

      const payload = {
        firstName: this.vmodel.fname,
        lastName: this.vmodel.lname,
        email: this.vmodel.email,
        phone: this.vmodel.mobile,
        password: this.vmodel.password,
        role: "user",
        // gender: "female",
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

          this.$router.push({ name: "login" });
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
  },
};
</script>

<style scoped>
.login-back {
  background: url("./assets/images/back.jpg") no-repeat center center;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  text-align: center;
}

.login-box {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0px 10px 30px rgba(24, 28, 33, 0.1);
  width: 420px;
  text-align: center;
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  color: #000000;
  margin-bottom: 1.5rem;
  font-family: "Orbitron";
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-toggle-icon {
  position: absolute;
  right: 10px;
  cursor: pointer;
  font-size: 18px;
  color: #7c7c7c;
}

.input-field {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.p-button {
  width: 100%;

  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  background: #e50914 !important;
  color: #fff !important;
  border: 2px solid #e50914 !important;
  font-family: "Orbitron";
}

.p-button:hover {
  width: 100% !important;
  background: #e50914 !important;
  color: #fff !important;
  border: 2px solid #e50914 !important;
  padding: 0.75rem !important;
  border: none;
  border-radius: 8px !important;
  font-size: 16px !important;
}

.p-inputtext:enabled:hover {
  border: 1px solid #e0e0df;
}
.p-inputtext:enabled:focus {
  border: 1px solid #e0e0df;
}

.google-button {
  width: 100%;
  background-color: #ffffff;
  color: #7c7c7c;
  padding: 0.75rem;
  border: 1px solid #e0e0df;
  border-radius: 8px;
  font-size: 16px;
}

.divider {
  text-align: center;
  margin: 1rem 0;
  color: #a0aec0;
}

.footer-text {
  margin-top: 1rem;
  font-size: 14px;
  color: #718096;
}

.create-account-link {
  color: #b22149;
  text-decoration: none;
  font-weight: bold;
}

.create-account-link:hover {
  text-decoration: underline;
}
.p-error {
  color: #dc3742;
}
</style>
