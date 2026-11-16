// src\hooks\useRegisterForm.ts
"use client";
import { useState } from "react";
import { z, ZodError } from "zod";

export const useRegisterForm = <T extends Record<string, unknown>>(
  initialValues: T,
  schema: z.ZodSchema<T>,
) => {
  const [formData, setFormData] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // сброс ошибки при изменении поля
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // функция для установки значения поля
  const setFieldValue = (name: keyof T, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name as string]: "" }));
  };

  // функция для сброса формы к начальным значениям
  const resetForm = () => {
    setFormData(initialValues);
    setErrors({});
  };

  const validateForm = () => {
    try {
      schema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: Record<string, string> = {};
        err.issues.forEach((error) => {
          if (error.path && error.path.length > 0) {
            const fieldName = String(error.path[0]);
            fieldErrors[fieldName] = error.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  return {
    formData,
    errors,
    setFieldValue,
    setFormData,
    handleChange,
    validateForm,
    resetForm,
  };
};
