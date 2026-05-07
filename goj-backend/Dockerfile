FROM golang:1.23.2-alpine

WORKDIR /app

RUN apk add --no-cache gcc git musl-dev

# 复制 go.mod 和 go.sum
COPY go.mod go.sum ./

# goproxy.cn currently serves an invalid zip for github.com/xuri/efp.
ENV GOPROXY=https://goproxy.io,direct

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
