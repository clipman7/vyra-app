import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { Text, TextStyle } from "react-native";
import { gradients } from "@/lib/theme";

type Props = {
  size?: number;
  style?: TextStyle;
};

/**
 * The one signature visual element: "Vyra" rendered in the aura gradient
 * (violet -> coral). Used sparingly — the splash/auth screen and the tab
 * bar header — everywhere else stays quiet.
 */
export function VyraWordmark({ size = 34, style }: Props) {
  const text = (
    <Text style={[{ fontSize: size, fontWeight: "800", letterSpacing: -0.8 }, style]}>
      Vyra
    </Text>
  );

  return (
    <MaskedView maskElement={text}>
      <LinearGradient
        colors={gradients.aura}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={[{ fontSize: size, fontWeight: "800", letterSpacing: -0.8 }, style, { opacity: 0 }]}>
          {"Vyra"}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
}
