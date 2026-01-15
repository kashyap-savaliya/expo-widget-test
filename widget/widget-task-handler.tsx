import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { HelloWidget } from './HelloWidget';

const nameToWidget = {
  // Hello will be the **name** with which we will reference our widget.
  Hello: HelloWidget,
};

const WIDGET_BG_COLOR_KEY = '@widget_bg_color';
const WIDGET_TEXT_KEY = '@widget_text';
const WIDGET_TEXT_COLOR_KEY = '@widget_text_color';
const WIDGET_FONT_SIZE_KEY = '@widget_font_size';

async function getWidgetSettings() {
  try {
    const [backgroundColor, text, textColor, fontSize] = await Promise.all([
      AsyncStorage.getItem(WIDGET_BG_COLOR_KEY),
      AsyncStorage.getItem(WIDGET_TEXT_KEY),
      AsyncStorage.getItem(WIDGET_TEXT_COLOR_KEY),
      AsyncStorage.getItem(WIDGET_FONT_SIZE_KEY),
    ]);
    
    return {
      backgroundColor: backgroundColor || '#ffffff',
      text: text || 'hii',
      textColor: textColor || '#000000',
      fontSize: fontSize ? parseInt(fontSize, 10) : 32,
    };
  } catch (error) {
    console.error('Error loading widget settings:', error);
    return {
      backgroundColor: '#ffffff',
      text: 'hii',
      textColor: '#000000',
      fontSize: 32,
    };
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;
  const Widget =
    nameToWidget[widgetInfo.widgetName as keyof typeof nameToWidget];

  const settings = await getWidgetSettings();

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
      props.renderWidget(<Widget {...settings} />);
      break;

    case 'WIDGET_UPDATE':
      props.renderWidget(<Widget {...settings} />);
      break;

    case 'WIDGET_RESIZED':
      props.renderWidget(<Widget {...settings} />);
      break;

    case 'WIDGET_DELETED':
      // Not needed for now
      break;

    case 'WIDGET_CLICK':
      // Not needed for now
      break;

    default:
      break;
  }
}