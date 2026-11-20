import { Pressable, Text } from 'react-native'

type SeletorFalsoProps = {
  testID: string
  value: Date
  onChange: (evento: unknown, data?: Date) => void
}

export default function DateTimePickerFalso({ testID, value, onChange }: SeletorFalsoProps) {
  return (
    <Pressable
      testID={testID}
      onPress={() => {
        const data = new Date(value)
        data.setHours(13, 7)
        onChange({ type: 'set' }, data)
      }}
    >
      <Text>{`Roda ${value.getHours()}:${value.getMinutes()}`}</Text>
    </Pressable>
  )
}

export const DateTimePickerAndroid = { open: jest.fn(), dismiss: jest.fn() }
