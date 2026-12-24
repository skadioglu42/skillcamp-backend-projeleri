# Proje 1 - Insertion Sort

Dizi: [22, 27, 16, 2, 18, 6]

## Aşamalar
- Başlangıç: [22, 27, 16, 2, 18, 6]
- 1. adım (27 yerleştirildi): [22, 27, 16, 2, 18, 6]
- 2. adım (16 yerleştirildi): [16, 22, 27, 2, 18, 6]
- 3. adım (2 yerleştirildi): [2, 16, 22, 27, 18, 6]
- 4. adım (18 yerleştirildi): [2, 16, 18, 22, 27, 6]
- 5. adım (6 yerleştirildi): [2, 6, 16, 18, 22, 27]

## Big-O gösterimi
O(n²)

## Time Complexity
Sıralı dizi [2, 6, 16, 18, 22, 27]. 18 sayısı 3. indistedir (6 elemanın ortası), bu yüzden **Average case** kapsamına girer.

## Selection Sort: [7, 3, 5, 8, 2, 9, 4, 15, 6] için ilk 4 adım
- Başlangıç: [7, 3, 5, 8, 2, 9, 4, 15, 6]
- 1. adım (en küçük 2, 0. indise): [2, 3, 5, 8, 7, 9, 4, 15, 6]
- 2. adım (en küçük 3, 1. indise): [2, 3, 5, 8, 7, 9, 4, 15, 6]
- 3. adım (en küçük 4, 2. indise): [2, 3, 4, 8, 7, 9, 5, 15, 6]
- 4. adım (en küçük 5, 3. indise): [2, 3, 4, 5, 7, 9, 8, 15, 6]
