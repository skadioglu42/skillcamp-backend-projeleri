# Proje 3 - Binary Search Tree

Dizi: [7, 5, 1, 8, 3, 6, 0, 9, 4, 2]

## Aşamalar
1. root 7 olur.
2. 5 eklenir: 7 düğümünün soluna.
3. 1 eklenir: 7 düğümünün soluna → 5 düğümünün soluna.
4. 8 eklenir: 7 düğümünün sağına.
5. 3 eklenir: 7 düğümünün soluna → 5 düğümünün soluna → 1 düğümünün sağına.
6. 6 eklenir: 7 düğümünün soluna → 5 düğümünün sağına.
7. 0 eklenir: 7 düğümünün soluna → 5 düğümünün soluna → 1 düğümünün soluna.
8. 9 eklenir: 7 düğümünün sağına → 8 düğümünün sağına.
9. 4 eklenir: 7 düğümünün soluna → 5 düğümünün soluna → 1 düğümünün sağına → 3 düğümünün sağına.
10. 2 eklenir: 7 düğümünün soluna → 5 düğümünün soluna → 1 düğümünün sağına → 3 düğümünün soluna.

## Ağaç
```
root: 7
    sol: 5
        sol: 1
            sol: 0
            sağ: 3
                sol: 2
                sağ: 4
        sağ: 6
    sağ: 8
        sağ: 9
```
