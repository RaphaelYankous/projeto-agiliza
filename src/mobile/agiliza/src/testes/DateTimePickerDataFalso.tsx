import { Pressable, Text, View } from 'react-native'

type SeletorFalsoProps = {
  testID: string
  value: Date
  onValueChange: (evento: unknown, data?: Date) => void
}

export default function DateTimePickerDataFalso({ testID, value, onValueChange }: SeletorFalsoProps) {
  return (
    <View>
      <Pressable
        testID={testID}
        onPress={() => onValueChange({ nativeEvent: { timestamp: 0, utcOffset: 0 } }, new Date(2030, 9, 21))}
      >
        <Text>{`Roda ${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Cancelar seleção de data" onPress={() => onValueChange({ type: 'dismissed' })}>
        <Text>Cancelar seleção de data</Text>
      </Pressable>
    </View>
  )
}

export const DateTimePickerAndroid = { open: jest.fn(), dismiss: jest.fn() }
