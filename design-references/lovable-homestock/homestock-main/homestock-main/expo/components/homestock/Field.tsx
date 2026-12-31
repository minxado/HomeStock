import { type ReactNode, type Ref, useId, useState } from "react";
import { TextInput, type TextInputInstance, type TextInputProps, View } from "react-native";

import { checkQuantity } from "@/features/homestock/domain/validation";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { IconButton } from "./Button";
import { Icon, type IconName } from "./Icon";
import { T } from "./Text";

type FieldProps = Omit<TextInputProps, "editable"> & {
  label: string;
  optional?: boolean;
  hint?: string;
  /** The message under the field; the whole field turns red with it. */
  error?: string | null;
  /** Red without a message of its own, for a part that writes the message elsewhere. */
  invalid?: boolean;
  disabled?: boolean;
  leading?: IconName;
  trailing?: ReactNode;
  hideLabel?: boolean;
  /** Classes for the bordered box. */
  boxClassName?: string;
  ref?: Ref<TextInputInstance>;
};

export function FieldMessage({ id, error, hint }: { id?: string; error?: string | null; hint?: string }) {
  if (!error && !hint) return null;
  return (
    <T
      nativeID={id}
      variant="small"
      aria-live={error ? "polite" : "off"}
      className={error ? "text-destructive" : undefined}
    >
      {error || hint}
    </T>
  );
}

/** Four distinct states: normal, focused (blue), invalid (red with icon) and disabled (filled, dimmed). */
export function TextField({
  label,
  optional,
  hint,
  error,
  invalid = Boolean(error),
  disabled = false,
  leading,
  trailing,
  hideLabel,
  boxClassName,
  className,
  onFocus,
  onBlur,
  ref,
  ...props
}: FieldProps) {
  const colors = useThemeColors();
  const messageId = useId();
  const [focused, setFocused] = useState(false);
  return (
    <View className="gap-[6px]">
      {hideLabel ? null : (
        <View className="flex-row items-baseline gap-[6px]">
          <T variant="label">{label}</T>
          {optional ? <T variant="small">Opcional</T> : null}
        </View>
      )}
      <View
        className={cn(
          "min-h-[52px] flex-row items-center gap-stack rounded-control border-[1.5px] border-field bg-input px-[14px]",
          focused && "border-primary",
          invalid && "border-destructive bg-destructive/10",
          disabled && "border-border bg-muted",
          boxClassName,
        )}
        style={focused ? { boxShadow: `0px 0px 0px 3px ${invalid ? colors.destructive : colors.primary}33` } : undefined}
      >
        {leading ? <Icon name={leading} size={20} color={invalid ? "destructive" : "mutedForeground"} /> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          editable={!disabled}
          placeholderTextColor={colors.mutedForeground}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={cn(
            "min-h-[48px] min-w-0 flex-1 font-body text-[16px] text-foreground web:outline-none",
            invalid && "text-destructive",
            disabled && "text-muted-foreground",
            className,
          )}
          {...props}
        />
        {trailing}
        {invalid ? <Icon name="error" size={22} color="destructive" /> : null}
      </View>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </View>
  );
}

export function PasswordField(props: FieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!visible}
      trailing={
        <IconButton
          icon={visible ? "eye-off" : "eye"}
          label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          color="mutedForeground"
          className="-mr-[6px]"
          onPress={() => setVisible(!visible)}
        />
      }
      {...props}
    />
  );
}

export function SearchField({ value, onChangeText, label, ...props }: Omit<FieldProps, "error" | "hint">) {
  return (
    <TextField
      hideLabel
      label={label}
      leading="search"
      value={value}
      onChangeText={onChangeText}
      autoCorrect={false}
      returnKeyType="search"
      boxClassName="rounded-full border-transparent bg-secondary"
      trailing={
        value ? (
          <IconButton icon="close" label="Borrar búsqueda" className="-mr-[10px]" onPress={() => onChangeText?.("")} />
        ) : undefined
      }
      {...props}
    />
  );
}

type QuantityFieldProps = {
  label: string;
  /** What is typed, kept as text so a wrong value stays visible next to its explanation. */
  value: string;
  onChange: (text: string) => void;
  hint?: string;
  onSubmit?: () => void;
};

/** A whole number from 0 up. A decimal turns the field red while it is being typed. */
export function QuantityField({ label, value, onChange, hint, onSubmit }: QuantityFieldProps) {
  const messageId = useId();
  const check = checkQuantity(value);
  const step = (by: number) => onChange(String(Math.max(0, (check.value ?? Math.floor(parseFloat(value) || 0)) + by)));
  return (
    <View className="gap-[6px]">
      <T variant="label">{label}</T>
      <View className="flex-row items-start gap-stack">
        <IconButton
          icon="remove"
          label="Restar uno"
          filled
          className="h-[52px] w-[52px] rounded-control"
          disabled={check.value === 0}
          onPress={() => step(-1)}
        />
        <View className="flex-1">
          <TextField
            hideLabel
            label={label}
            value={value}
            onChangeText={onChange}
            invalid={check.error !== null}
            aria-describedby={messageId}
            keyboardType="number-pad"
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={onSubmit}
          />
        </View>
        <IconButton
          icon="add"
          label="Sumar uno"
          filled
          className="h-[52px] w-[52px] rounded-control"
          disabled={(check.value ?? 0) >= 9999}
          onPress={() => step(1)}
        />
      </View>
      <FieldMessage id={messageId} error={check.error} hint={hint} />
    </View>
  );
}
