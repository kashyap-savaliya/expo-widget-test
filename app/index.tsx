import { HelloWidget } from "@/widget/HelloWidget";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { requestWidgetUpdate } from "react-native-android-widget";
import ColorPicker, { HueSlider, Panel1 } from "reanimated-color-picker";

const WIDGET_BG_COLOR_KEY = "@widget_bg_color";
const WIDGET_TEXT_KEY = "@widget_text";
const WIDGET_TEXT_COLOR_KEY = "@widget_text_color";
const WIDGET_FONT_SIZE_KEY = "@widget_font_size";

// Error boundary to catch widget errors
class WidgetErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Widget Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Safe WidgetPreview wrapper
function SafeWidgetPreview({ 
  backgroundColor, 
  text, 
  textColor, 
  fontSize 
}: { 
  backgroundColor?: string;
  text?: string;
  textColor?: string;
  fontSize?: number;
}) {
  const [WidgetPreview, setWidgetPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [widgetColor, setWidgetColor] = useState<string>(backgroundColor || "#ffffff");
  const [widgetText, setWidgetText] = useState<string>(text || "hii");
  const [widgetTextColor, setWidgetTextColor] = useState<string>(textColor || "#000000");
  const [widgetFontSize, setWidgetFontSize] = useState<number>(fontSize || 32);
  const isExpoGo = Constants.executionEnvironment === "storeClient";

  useEffect(() => {
    if (backgroundColor) setWidgetColor(backgroundColor);
    if (text) setWidgetText(text);
    if (textColor) setWidgetTextColor(textColor);
    if (fontSize) setWidgetFontSize(fontSize);
  }, [backgroundColor, text, textColor, fontSize]);

  useEffect(() => {
    if (isExpoGo) {
      setError(
        "Android Widget requires a development build.\n\nPlease run:\nnpx expo run:android"
      );
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const widgetModule = require("react-native-android-widget");
      if (widgetModule?.WidgetPreview) {
        setWidgetPreview(() => widgetModule.WidgetPreview);
      } else {
        setError("WidgetPreview component not found");
      }
    } catch {
      setError(
        "Android Widget requires a development build.\n\nPlease run:\nnpx expo run:android"
      );
    }
  }, [isExpoGo]);

  if (error) {
    return (
      <View style={styles.fallbackContainer}>
        <View style={styles.widgetPlaceholder}>
          <HelloWidget 
            backgroundColor={widgetColor}
            text={widgetText}
            textColor={widgetTextColor}
            fontSize={widgetFontSize}
          />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  if (!WidgetPreview) {
    return (
      <View style={styles.fallbackContainer}>
        <View style={styles.widgetPlaceholder}>
          <HelloWidget 
            backgroundColor={widgetColor}
            text={widgetText}
            textColor={widgetTextColor}
            fontSize={widgetFontSize}
          />
        </View>
        <Text style={styles.loadingText}>Loading widget preview...</Text>
      </View>
    );
  }

  return (
    <WidgetErrorBoundary
      fallback={
        <View style={styles.fallbackContainer}>
          <View style={styles.widgetPlaceholder}>
            <HelloWidget 
              backgroundColor={widgetColor}
              text={widgetText}
              textColor={widgetTextColor}
              fontSize={widgetFontSize}
            />
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              Android Widget requires a development build.
            </Text>
          </View>
        </View>
      }
    >
      <WidgetPreview
        renderWidget={() => (
          <HelloWidget 
            backgroundColor={widgetColor}
            text={widgetText}
            textColor={widgetTextColor}
            fontSize={widgetFontSize}
          />
        )}
        width={320}
        height={200}
      />
    </WidgetErrorBoundary>
  );
}

export default function Index() {
  const [widgetBgColor, setWidgetBgColor] = useState<string>("#ffffff");
  
  const [widgetText, setWidgetText] = useState<string>("hii");
  const [widgetTextColor, setWidgetTextColor] = useState<string>("#000000");
  const [fontSize, setFontSize] = useState<number>(32);
  
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [showTextColorPicker, setShowTextColorPicker] = useState<boolean>(false);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const isInitialLoad = useRef<boolean>(true);

  useEffect(() => {
    loadSavedSettings();
  }, []);

  const loadSavedSettings = async () => {
    try {
      const [bgColor, text, textColor, fontSizeStr] = await Promise.all([
        AsyncStorage.getItem(WIDGET_BG_COLOR_KEY),
        AsyncStorage.getItem(WIDGET_TEXT_KEY),
        AsyncStorage.getItem(WIDGET_TEXT_COLOR_KEY),
        AsyncStorage.getItem(WIDGET_FONT_SIZE_KEY),
      ]);
      
      if (bgColor) {
        setWidgetBgColor(bgColor);
      }
      if (text) setWidgetText(text);
      if (textColor) setWidgetTextColor(textColor);
      if (fontSizeStr) setFontSize(parseInt(fontSizeStr, 10));
      
      isInitialLoad.current = false;
    } catch (error) {
      console.error("Error loading settings:", error);
      isInitialLoad.current = false;
    }
  };

  const refreshWidget = useCallback(async () => {
    try {
      await requestWidgetUpdate({
        widgetName: "Hello",
        renderWidget: async () => {
          return (
            <HelloWidget 
              backgroundColor={widgetBgColor}
              text={widgetText}
              textColor={widgetTextColor}
              fontSize={fontSize}
            />
          );
        },
        widgetNotFound: () => {
          console.log("Widget not found on home screen");
        },
      });
    } catch (error) {
      console.error("Error refreshing widget:", error);
    }
  }, [widgetBgColor, widgetText, widgetTextColor, fontSize]);

  const saveSettings = useCallback(async () => {
    setIsApplying(true);
    try {
      await Promise.all([
        AsyncStorage.setItem(WIDGET_BG_COLOR_KEY, widgetBgColor),
        AsyncStorage.setItem(WIDGET_TEXT_KEY, widgetText),
        AsyncStorage.setItem(WIDGET_TEXT_COLOR_KEY, widgetTextColor),
        AsyncStorage.setItem(WIDGET_FONT_SIZE_KEY, fontSize.toString()),
      ]);
      
      await refreshWidget();
      
      // Show success feedback
      setTimeout(() => {
        setIsApplying(false);
      }, 1000);
    } catch (error) {
      console.error("Error saving settings:", error);
      setIsApplying(false);
    }
  }, [widgetBgColor, widgetText, widgetTextColor, fontSize, refreshWidget]);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Customize Widget</Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, isApplying && styles.saveButtonDisabled]}
          onPress={saveSettings}
          disabled={isApplying}
        >
          <Text style={styles.saveButtonText}>
            {isApplying ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>

        {/* Background Color Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Background Color</Text>
          <View style={styles.colorPreviewRow}>
            <TouchableOpacity
              style={[styles.colorPreview, { backgroundColor: widgetBgColor }]}
              onPress={() => setShowColorPicker(true)}
            >
              <View style={[styles.colorPreviewInner, { backgroundColor: widgetBgColor }]} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.colorPickerButton}
              onPress={() => setShowColorPicker(true)}
            >
              <Text style={styles.colorPickerButtonText}>Choose Color</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Text Customization Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Text Content</Text>
          <TextInput
            style={styles.textInput}
            value={widgetText}
            onChangeText={setWidgetText}
            placeholder="Enter text..."
            placeholderTextColor="#999"
            maxLength={50}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Text Color</Text>
          <View style={styles.colorPreviewRow}>
            <TouchableOpacity
              style={[styles.colorPreview, { backgroundColor: widgetTextColor }]}
              onPress={() => setShowTextColorPicker(true)}
            >
              <View style={[styles.colorPreviewInner, { backgroundColor: widgetTextColor }]} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.colorPickerButton}
              onPress={() => setShowTextColorPicker(true)}
            >
              <Text style={styles.colorPickerButtonText}>Choose Color</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Font Size: {fontSize}px</Text>
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>16</Text>
            <View style={styles.sliderRow}>
              <TouchableOpacity
                style={styles.sliderButton}
                onPress={() => setFontSize(Math.max(16, fontSize - 2))}
              >
                <Text style={styles.sliderButtonText}>−</Text>
              </TouchableOpacity>
              <View style={styles.sliderTrack}>
                <View 
                  style={[
                    styles.sliderFill, 
                    { width: `${((fontSize - 16) / (64 - 16)) * 100}%` }
                  ]} 
                />
              </View>
              <TouchableOpacity
                style={styles.sliderButton}
                onPress={() => setFontSize(Math.min(64, fontSize + 2))}
              >
                <Text style={styles.sliderButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.sliderLabel}>64</Text>
          </View>
        </View>

        {/* Preview Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preview</Text>
          <SafeWidgetPreview 
            backgroundColor={widgetBgColor}
            text={widgetText}
            textColor={widgetTextColor}
            fontSize={fontSize}
          />
        </View>
      </ScrollView>

      {/* Color Picker Modal */}
      {showColorPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Background Color</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowColorPicker(false)}
              >
                <Text style={styles.modalCloseText}>Done</Text>
              </TouchableOpacity>
            </View>
            <ColorPicker
              value={widgetBgColor}
              onChangeJS={(colors) => {
                setWidgetBgColor(colors.hex);
              }}
              style={styles.colorPicker}
            >
              <Panel1 style={styles.panel1} />
              <HueSlider style={styles.slider} />
            </ColorPicker>
          </View>
        </View>
      )}

      {/* Text Color Picker Modal */}
      {showTextColorPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Text Color</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowTextColorPicker(false)}
              >
                <Text style={styles.modalCloseText}>Done</Text>
              </TouchableOpacity>
            </View>
            <ColorPicker
              value={widgetTextColor}
              onChangeJS={(colors) => {
                setWidgetTextColor(colors.hex);
              }}
              style={styles.colorPicker}
            >
              <Panel1 style={styles.panel1} />
              <HueSlider style={styles.slider} />
            </ColorPicker>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
    marginTop: Platform.OS === "ios" ? 50 : 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.5,
  },
  saveButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#007AFF",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
    marginBottom: 12,
  },
  colorPreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  colorPreview: {
    width: 50,
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  colorPreviewInner: {
    width: "100%",
    height: "100%",
  },
  colorPickerButton: {
    flex: 1,
    backgroundColor: "#007AFF",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  colorPickerButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  textInput: {
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: "#000",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sliderLabel: {
    fontSize: 14,
    color: "#8E8E93",
    width: 30,
    textAlign: "center",
  },
  sliderRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sliderButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#F2F2F7",
    justifyContent: "center",
    alignItems: "center",
  },
  sliderButtonText: {
    fontSize: 20,
    color: "#007AFF",
    fontWeight: "600",
  },
  sliderTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "#E5E5EA",
    borderRadius: 2,
    overflow: "hidden",
  },
  sliderFill: {
    height: "100%",
    backgroundColor: "#007AFF",
  },
  fallbackContainer: {
    alignItems: "center",
    padding: 20,
  },
  widgetPlaceholder: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 10,
    backgroundColor: "#F9F9F9",
  },
  errorContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#FFF3CD",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFC107",
    maxWidth: 350,
  },
  errorText: {
    color: "#856404",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#8E8E93",
    fontSize: 14,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
  },
  modalCloseButton: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: 17,
    color: "#007AFF",
    fontWeight: "600",
  },
  colorPicker: {
    width: "100%",
  },
  panel1: {
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  slider: {
    borderRadius: 12,
    height: 40,
  },
});
