// src/components/forms/FormInput.tsx
import { Controller } from 'react-hook-form';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import { useState } from 'react';
import Iconify from "../iconify/Iconify";
import type { Control, FieldValues, Path } from 'react-hook-form';

interface FormInputProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  startIcon?: string; // Icon name
  endIcon?: string;   // Icon name
}

export function FormInput<T extends FieldValues>({
  name,
  control,
  label,
  type = 'text',
  placeholder,
  disabled = false,
  multiline = false,
  rows = 1,
  startIcon,
  endIcon,
}: FormInputProps<T>) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === 'password';
  const inputType = isPasswordField && showPassword ? 'text' : type;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          label={label}
          type={inputType}
          placeholder={placeholder}
          error={!!error}
          helperText={error?.message}
          disabled={disabled}
          multiline={multiline}
          rows={rows}
          margin="normal"
          InputProps={{
            startAdornment: startIcon ? (
              <InputAdornment position="start">
                <Iconify icon={startIcon} width={20} sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ) : undefined,
            endAdornment: isPasswordField ? (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                >
                  <Iconify
                    icon={showPassword ? 'mdi:eye-off' : 'mdi:eye'}
                    width={20}
                  />
                </IconButton>
              </InputAdornment>
            ) : endIcon ? (
              <InputAdornment position="end">
                <Iconify icon={endIcon} width={20} sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ) : undefined,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: "20px",
            },
          }}
        />
      )}
    />
  );
}