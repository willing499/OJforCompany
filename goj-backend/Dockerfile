FROM golang:1.23.2-alpine

WORKDIR /app

RUN apk add --no-cache gcc musl-dev

# 复制 go.mod 和 go.sum
COPY go.mod go.sum ./

# 【关键：插入这一行】设置国内 Go 代理
RUN go env -w GOPROXY=https://goproxy.cn,direct

# 下载依赖
RUN go mod download

# 安装 air 用于热更新
RUN go install github.com/air-verse/air@v1.52.3

# 复制源代码
COPY . .

# 构建应用
RUN go build -o main cmd/main.go

# 暴露端口
EXPOSE 3000

# 运行应用
CMD ["./main"] 
