import { forwardRef, ReactNode } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { colors, radii, spacing, typography } from "@/lib/theme";

type Variant = "outlined" | "filled";

type Props = TextInputProps & {
  label?: string;
  error?: string | null;
  variant?: Variant;
  /** e.g. a show/hide-password icon, rendered inside the field on the right */
  rightElement?: ReactNode;
  containerStyle?: ViewStyle;
};

export const TextField = forwardRef<TextInput, Props>(
  (
    { label, error, variant = "outlined", rightElement, containerStyle, style, ...rest },
    ref
  ) => {
    return (
      <View style={[{ marginBottom: spacing.md }, containerStyle]}>
        {label ? <Text style={[typography.small, styles.label]}>{label}</Text> : null}
        <View
          style={[
            styles.wrapper,
            variant === "filled" ? styles.wrapperFilled : styles.wrapperOutlined,
            rest.multiline ? styles.wrapperMultiline : null,
            error ? styles.wrapperError : null,
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={colors.slateSoft}
            style={[styles.input, style]}
            {...rest}
          />
          {rightElement}
        </View>
        {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}
      </View>
    );
  }
);
TextField.displayName = "TextField";

const styles = StyleSheet.create({
  label: {
    color: colors.slate,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
  },
  wrapperOutlined: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.paperElevated,
  },
  wrapperFilled: {
    height: 48,
    borderWidth: 1,
    borderColor: "#EFEEF3",
    backgroundColor: "#F7F6FA",
    borderRadius: radii.sm,
  },
  wrapperMultiline: {
    height: undefined,
    alignItems: "flex-start",
    paddingVertical: spacing.sm,
  },
  wrapperError: { borderColor: colors.danger },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1A1526",
    height: "100%",
  },
  error: { color: colors.danger, marginTop: spacing.xs },
});
