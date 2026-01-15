'use no memo';
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

interface HelloWidgetProps {
  backgroundColor?: string;
  text?: string;
  textColor?: string;
  fontSize?: number;
}

export function HelloWidget({ 
  backgroundColor = '#ffffff',
  text = 'hii',
  textColor = '#000000',
  fontSize = 32
}: HelloWidgetProps = {}) {
  // Convert hex strings to valid color type
  const bgColor = backgroundColor as any;
  const txtColor = textColor as any;
  
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: bgColor,
        borderRadius: 16,
      }}
      accessibilityLabel="Hello world widget"
    >
      <TextWidget
        text={text}
        style={{
          fontSize: fontSize,
          fontFamily: 'Inter',
          color: txtColor,
        }}
      />
    </FlexWidget>
  );
}