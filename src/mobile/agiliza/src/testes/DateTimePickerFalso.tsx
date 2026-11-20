import { Pressable, Text } from 'react-native'

type SeletorFalsoProps = {
  testID: string
  value: Date
  onValueChange: (evento: unknown, data: Date) => void
}

export default function DateTimePickerFalso({ testID, value, onValueChange }: SeletorFalsoProps) {
  return (
    <Pressable
      testID={testID}
      onPress={() => {
        const data = new Date(value)
        data.setHours(13, 7)
        onValueChange({ nativeEvent: { timestamp: data.getTime(), utcOffset: 0 } }, data)
      }}
    >
      <Text>{`Roda ${value.getHours()}:${value.getMinutes()}`}</Text>
    </Pressable>
  )
}

export const DateTimePickerAndroid = { open: jest.fn(), dismiss: jest.fn() }
