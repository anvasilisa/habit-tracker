import {
  Activity, AlarmClock, Apple, BedDouble, Bike, BookOpen, BriefcaseBusiness,
  CalendarDays, Camera, Coffee, Coins, CookingPot, Dog, Droplets, Dumbbell,
  Film, Flower2, Footprints, Gamepad2, GraduationCap, Headphones, HeartPulse,
  House, Languages, Laptop, Mail, Moon, Music, NotebookPen, Paintbrush, Pencil,
  PiggyBank, Pill, Salad, ShoppingBasket, Sprout, Trash2, Trees, Wallet, WashingMachine,
} from 'lucide-react'

export const palette = [
  ['#C46060', 'Терракотовый'], ['#F6D336', 'Жёлтый'], ['#B2CE66', 'Лаймовый'],
  ['#6CCE66', 'Зелёный'], ['#66CEB4', 'Мятный'], ['#3F32C7', 'Индиго'],
  ['#D67FDD', 'Сиреневый'], ['#DD7F9C', 'Розовый'], ['#D13133', 'Красный'],
  ['#DA9E05', 'Янтарный'],
]

export const icons = {
  Dumbbell: [Dumbbell, 'Гантель'],
  Bike: [Bike, 'Велосипед'],
  Footprints: [Footprints, 'Следы'],
  Activity: [Activity, 'Активность'],
  HeartPulse: [HeartPulse, 'Сердце'],
  Pill: [Pill, 'Таблетка'],
  Droplets: [Droplets, 'Капли воды'],
  Apple: [Apple, 'Яблоко'],
  Salad: [Salad, 'Салат'],
  CookingPot: [CookingPot, 'Кастрюля'],
  Coffee: [Coffee, 'Кофе'],
  Moon: [Moon, 'Луна'],
  BedDouble: [BedDouble, 'Кровать'],
  AlarmClock: [AlarmClock, 'Будильник'],
  BookOpen: [BookOpen, 'Открытая книга'],
  GraduationCap: [GraduationCap, 'Учебная шапочка'],
  NotebookPen: [NotebookPen, 'Блокнот'],
  Languages: [Languages, 'Языки'],
  Pencil: [Pencil, 'Карандаш'],
  Paintbrush: [Paintbrush, 'Кисть'],
  Music: [Music, 'Музыка'],
  Camera: [Camera, 'Камера'],
  Laptop: [Laptop, 'Ноутбук'],
  BriefcaseBusiness: [BriefcaseBusiness, 'Портфель'],
  CalendarDays: [CalendarDays, 'Календарь'],
  Mail: [Mail, 'Письмо'],
  House: [House, 'Дом'],
  WashingMachine: [WashingMachine, 'Стиральная машина'],
  Trash2: [Trash2, 'Корзина'],
  ShoppingBasket: [ShoppingBasket, 'Покупки'],
  Dog: [Dog, 'Собака'],
  Sprout: [Sprout, 'Росток'],
  Flower2: [Flower2, 'Цветок'],
  Trees: [Trees, 'Деревья'],
  Gamepad2: [Gamepad2, 'Геймпад'],
  Headphones: [Headphones, 'Наушники'],
  Film: [Film, 'Кино'],
  Wallet: [Wallet, 'Кошелёк'],
  PiggyBank: [PiggyBank, 'Копилка'],
  Coins: [Coins, 'Монеты'],
}

export const entryTypes = [
  { value: 'habit', label: 'Привычка' },
  { value: 'task', label: 'Регулярное дело' },
]

export const week = [
  { value: 1, short: 'Пн', name: 'Понедельник' },
  { value: 2, short: 'Вт', name: 'Вторник' },
  { value: 3, short: 'Ср', name: 'Среда' },
  { value: 4, short: 'Чт', name: 'Четверг' },
  { value: 5, short: 'Пт', name: 'Пятница' },
  { value: 6, short: 'Сб', name: 'Суббота' },
  { value: 0, short: 'Вс', name: 'Воскресенье' },
]
