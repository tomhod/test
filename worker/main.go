package main

import (
	"fmt"
	"image/color"
	"log"
	"net/http"
	"bytes"
	"encoding/json"

	"gocv.io/x/gocv"
)

type Alert struct {
	CameraId int    `json:"cameraId"`
	Message  string `json:"message"`
}

func postAlert(alert Alert) {
	data, _ := json.Marshal(alert)
	http.Post("http://localhost:3000/alerts", "application/json", bytes.NewBuffer(data))
}

func processCamera(id int, url string) {
	webcam, err := gocv.OpenVideoCapture(url)
	if err != nil {
		log.Printf("error opening stream: %v", err)
		return
	}
	defer webcam.Close()

	window := gocv.NewWindow(fmt.Sprintf("Camera %d", id))
	defer window.Close()

	img := gocv.NewMat()
	defer img.Close()

	classifier := gocv.NewCascadeClassifier()
	classifier.Load("haarcascade_frontalface_default.xml")

	for {
		if ok := webcam.Read(&img); !ok {
			continue
		}
		rects := classifier.DetectMultiScale(img)
		for _, r := range rects {
			gocv.Rectangle(&img, r, color.RGBA{255, 0, 0, 0}, 2)
			postAlert(Alert{CameraId: id, Message: "Face detected"})
		}
		window.IMShow(img)
		window.WaitKey(1)
	}
}

func main() {
	fmt.Println("Worker started...")
	processCamera(1, "rtsp://yourcameraurl")
}
