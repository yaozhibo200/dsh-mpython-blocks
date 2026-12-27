data = [65, 3, 25, 129, 311, 93, 88, 156, 72, 29, 336, 168, 108, 27]
print('排序前数据：', data)

n = len(data)
i = 0

# 使用while循环
while i < n - 1:
    swapped = False  # 标志变量，用于判断是否发生交换
    j = 0
    while j < n - i - 1:
        if data[j] > data[j + 1]:
            data[j], data[j + 1] = data[j + 1], data[j]
            swapped = True  # 发生交换，设置标志为True
        j += 1
    if not swapped:  # 如果没有发生交换，说明已经排好序
        break
    print(f"第{i + 1}轮遍历: {data}")
    i += 1

# 输出排序后的数据
print('排序后数据：', data)