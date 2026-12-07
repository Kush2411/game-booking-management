<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="login-back">
    <div class="login-box">
      <h2 class="login-title">Login. Play. Conquer</h2>
      <div class="form">
        <!-- Email/Phone Input -->

        <div class="form-field">
          <InputText
            v-model="vmodel.email"
            id="email-phone"
            type="text"
            placeholder="Enter your email"
            :class="{
              'p-invalid': v$.vmodel.email.$error,
            }"
          />
          <span
            v-if="v$.vmodel.email.$error && v$.vmodel.email.required.$invalid"
            id="email-help"
            class="p-error text-left mt-2 ml-1"
          >
            {{ v$.vmodel.email.required.$message.replace("Value", "email") }}
          </span>
          <span
            v-else-if="v$.vmodel.email.$error && v$.vmodel.email.email.$invalid"
            class="p-error mt-2 ml-1"
          >
            Please enter a valid email address
          </span>

          <!-- <span
            v-else-if="
              v$.vmodel.email.$error &&
              v$.vmodel.email.max.$invalid
            "
            id="email-help"
            class="p-error text-left mt-2"
          >
            {{ v$.vmodel.email.max.$message }}
          </span> -->
        </div>

        <!-- Password Input -->

        <div class="form-field password-field">
          <div class="password-wrapper">
            <InputText
              v-model="vmodel.password"
              id="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              class="input-field"
              v-on:keyup.enter="login"
              :class="{
                'p-invalid': v$.vmodel.password.$error,
              }"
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
            id="password-help"
            class="p-error text-left mt-2"
          >
            {{
              v$.vmodel.password.required.$message.replace("Value", "Password")
            }}
          </span>
          <div class="flex justify-content-end mt-1">
            <router-link to="/forgot-password" class="ml-1 text-blue-400">
              Forgot Password?
            </router-link>
          </div>
          <!-- <span
            v-else-if="
              v$.vmodel.password.$error && v$.vmodel.password.min.$invalid
            "
            id="password-help"
            class="p-error text-left mt-2"
          >
            {{ v$.vmodel.password.min.$message }}
          </span>
          <span
            v-else-if="
              v$.vmodel.password.$error && v$.vmodel.password.max.$invalid
            "
            id="password-help"
            class="p-error text-left mt-2"
          >
            {{ v$.vmodel.password.max.$message }}
          </span> -->
          <!-- <div class="forgot-password">
            <router-link to="/forgot-password" class="forgot-password-link">
              Forgot Password?
            </router-link>
          </div> -->
        </div>
        <!-- <div class="flex" style="justify-content: end">
          <router-link
            to="/forgotpassword"
            class="text-blue-400"
          >
            Forgot Password?
          </router-link>
        </div> -->

        <!-- Login Button -->
        <Button label="Login" @click="login" :loading="submitted" />
        <div class="flex register-option">
          <span>Not registered yet? </span>
          <router-link to="/register" class="ml-1 text-blue-400">
            Create account
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// import websocketManager from "@/services/websocketManager";
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required, email } from "@vuelidate/validators";
// import { jwtDecode } from "jwt-decode";
export default {
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      vmodel: {
        email: "",
        password: "",
      },
      loginSubmitting: false,
      showPassword: false,
      submitted: false,
    };
  },
  validations() {
    return {
      vmodel: {
        email: { required, email },
        password: { required },
      },
    };
  },
  mounted() {
    this.$store.commit("resetCognitoInfo");
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    async login() {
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
        email: this.vmodel.email,
        password: this.vmodel.password,
      };
      this.submitted = true;
      try {
        const response = await APIService.post("auth/all/login", payload);
        if (
          response.data.success &&
          response.data.success == true &&
          response.data.token &&
          response.data.token !== "" &&
          response.data.token !== null
        ) {
          // const decoded = jwtDecode(response.data.token);
          this.$store.commit("setLoggedIn", true);
          this.$store.commit("setUserToken", response.data.token);
          this.$store.commit("setUserInfo", response.data.user);
          this.$store.commit("setUserRole", response.data.user.role);
          const role = this.$store.state.userRole;

          // role-based redirect
          if (role === "admin") {
            this.$router.push({ name: "Dashboard" });
          } else {
            this.$router.push({ name: "Home" });
          }
          // this.$router.push({ name: "Home" });
          this.$toast.add({
            severity: "success",
            summary: "Login Successful",
            detail: "Welcome back!",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Login Failed",
            detail: response.data?.message || "Invalid credentials",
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
.forgot-password {
  text-align: right;
  margin-top: 0.5rem;
}

.forgot-password-link {
  color: #dc3742;
  text-decoration: none;
  font-size: 14px;
}

.forgot-password-link:hover {
  text-decoration: underline;
}
.google-icon {
  margin-right: 8px;
  font-size: 18px;
}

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
