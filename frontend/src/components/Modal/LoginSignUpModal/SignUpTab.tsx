import { useFormik } from "formik";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "../../../App";
import { User, Mail, Phone, Lock, ShieldCheck, AlertCircle, } from "lucide-react";
import { AxiosError, type AxiosResponse } from "axios";
import api from "../../../api/axios";
import { SignUpValidationSchema, type SignUpFormData } from "../../../schemas/ValidationSchema";


type SignUpTabProps = {
  onClose: () => void;
};

const SignUpTab = ({ onClose }: SignUpTabProps): React.JSX.Element => {

  const { isPending, isError, error, mutate } = useMutation<AxiosResponse, AxiosError, SignUpFormData>({
    mutationFn: async (values: SignUpFormData) => {
      const response = await api.post("/user/register", values);
      return response;
    },
    onError: (error) => {
      console.error("Sign Up Error:", error);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["me"], data);
      onClose();
    },
  });

  const formik = useFormik({
    initialValues: {
      userName: "",
      userID: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: SignUpValidationSchema,
    onSubmit: (values: SignUpFormData) => {
      mutate(values);
    },
  });

  const { values, errors, handleChange, handleBlur, handleSubmit, touched } = formik;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 overflow-y-auto scrollbar-thin scrollbar-thumb-surface_1">

      {/* Heading */}
      <div className="mb-5 space-y-1">
        <h2 className="text-2xl sm:text-3xl font-bold text-text_primary">
          Create Account
        </h2>
        <p className="text-sm text-text_label">
          Join StreamVibe and enjoy unlimited entertainment.
        </p>
      </div>

      {
        isError &&
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-error/15 border border-error/30 text-error text-sm">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error.message}</span>
        </div>
      }

      {/* Form Fields */}
      {[
        {
          name: "userName",
          label: "Full Name",
          placeholder: "Enter your full name",
          type: "text",
          icon: <User size={20} />,
        },
        {
          name: "email",
          label: "Email Address",
          placeholder: "jonas_kahnwald@gmail.com",
          type: "email",
          icon: <Mail size={20} />,
        },
         {
          name: "userID",
          label: "User ID",
          placeholder: "Enter your user ID",
          type: "text",
          icon: <User size={20} />,
        },
        {
          name: "phoneNumber",
          label: "Phone Number",
          placeholder: "Enter 10 digit phone number",
          type: "tel",
          icon: <Phone size={20} />,
        },
        {
          name: "password",
          label: "Password",
          placeholder: "Create a password",
          type: "password",
          icon: <Lock size={20} />,
        },
        {
          name: "confirmPassword",
          label: "Confirm Password",
          placeholder: "Re-enter your password",
          type: "password",
          icon: <ShieldCheck size={20} />,
        },
      ].map((field) => {
        const hasError = Boolean(
          touched[field.name] && errors[field.name]
        );

        return (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-semibold text-text_label"
            >
              {field.label}
            </label>

            <div
              className={`flex items-center gap-3 rounded-lg
            border px-3 py-3 transition-all
            focus-within:ring-2 focus-within:ring-purple-500
            ${hasError
                  ? "border-red-500"
                  : "border-gray-300"
                }`}
            >
              <span className="shrink-0 text-text_label">
                {field.icon}
              </span>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                value={values[field.name]}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={field.placeholder}
                autoComplete={
                  field.name === "userName"
                    ? "name"
                    : field.name === "userID"
                      ? "email"
                      : field.name === "phoneNumber"
                        ? "tel"
                        : field.name === "password"
                          ? "new-password"
                          : "new-password"
                }
                className="w-full min-w-0 bg-transparent
              text-sm text-text_primary outline-none
              placeholder:text-gray-400"
              />
            </div>

            {hasError && (
              <p className="mt-2 text-sm text-red-500">
                {errors[field.name]}
              </p>
            )}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-purple-600
      py-3 font-semibold text-white
      transition-all hover:bg-purple-700
      active:scale-[0.98]
      disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );

};

export default SignUpTab;