from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from sklearn.linear_model import LogisticRegression
import numpy as np

app = FastAPI(title="SmartMeet AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Room(BaseModel):
    roomName: str
    capacity: int
    equipment: List[str] = []
    location: Optional[str] = None


class RecommendRoomRequest(BaseModel):
    participants: int
    equipment: List[str] = []
    date: str
    time: str
    rooms: List[Room]


class RecommendRoomResponseItem(BaseModel):
    roomName: str
    score: float
    capacity: int
    equipment: List[str]
    location: Optional[str] = None


class NoShowRequest(BaseModel):
    user_past_no_show_rate: float = 0.1  # 0-1
    user_cancellation_rate: float = 0.1  # 0-1
    past_attendance_rate: float = 0.9    # 0-1
    meeting_size: int
    meeting_hour: int  # 0-23


class NoShowResponse(BaseModel):
    probability_of_no_show: float


class SuggestTimeRequest(BaseModel):
    date: str
    participants: int
    duration: int  # minutes
    existing_slots: Optional[List[str]] = None  # list of "HH:MM"


class SuggestTimeSlot(BaseModel):
    start_time: str
    congestion_score: float


class SuggestTimeResponse(BaseModel):
    suggested_slots: List[SuggestTimeSlot]


def build_no_show_model() -> LogisticRegression:
    # Synthetic training data: [no_show_rate, cancel_rate, attendance_rate, meeting_size, hour]
    X = np.array(
        [
            [0.1, 0.1, 0.9, 4, 10],
            [0.2, 0.3, 0.7, 6, 11],
            [0.6, 0.5, 0.4, 5, 8],
            [0.7, 0.6, 0.3, 3, 9],
            [0.8, 0.7, 0.2, 8, 13],
            [0.3, 0.2, 0.8, 10, 15],
            [0.9, 0.8, 0.1, 2, 7],
            [0.05, 0.05, 0.95, 5, 14],
            [0.4, 0.4, 0.6, 12, 16],
            [0.2, 0.2, 0.8, 6, 9],
        ]
    )
    # Labels: 1 = no-show, 0 = attended
    y = np.array([0, 0, 1, 1, 1, 0, 1, 0, 1, 0])

    model = LogisticRegression()
    model.fit(X, y)
    return model


no_show_model = build_no_show_model()


@app.get("/")
def read_root():
    return {"message": "SmartMeet AI service"}


@app.post("/recommend-room", response_model=List[RecommendRoomResponseItem])
def recommend_room(req: RecommendRoomRequest):
    scored = []
    for room in req.rooms:
        # capacity score: closer capacity to participants is better
        capacity_diff = max(room.capacity - req.participants, 0)
        capacity_score = 1.0 / (1 + abs(room.capacity - req.participants))

        # equipment score: fraction of required equipment available
        if req.equipment:
            matches = len(set(e.lower() for e in req.equipment) & set(e.lower() for e in room.equipment))
            equipment_score = matches / len(req.equipment)
        else:
            equipment_score = 0.5

        # availability/time not modeled here since Node controls availability
        score = 0.6 * capacity_score + 0.4 * equipment_score
        scored.append(
            RecommendRoomResponseItem(
                roomName=room.roomName,
                score=float(round(score, 3)),
                capacity=room.capacity,
                equipment=room.equipment,
                location=room.location,
            )
        )

    scored.sort(key=lambda x: x.score, reverse=True)
    return scored[:3]


@app.post("/predict-no-show", response_model=NoShowResponse)
def predict_no_show(req: NoShowRequest):
    features = np.array(
        [
            [
                req.user_past_no_show_rate,
                req.user_cancellation_rate,
                req.past_attendance_rate,
                req.meeting_size,
                req.meeting_hour,
            ]
        ]
    )
    prob = no_show_model.predict_proba(features)[0][1]
    return NoShowResponse(probability_of_no_show=float(round(prob, 3)))


@app.post("/suggest-time", response_model=SuggestTimeResponse)
def suggest_time(req: SuggestTimeRequest):
    # Basic congestion model: treat provided existing_slots as congested hours
    existing = req.existing_slots or []
    hour_counts = {}
    for slot in existing:
        try:
            hour = int(slot.split(":")[0])
        except Exception:
            continue
        hour_counts[hour] = hour_counts.get(hour, 0) + 1

    # Office hours 8-18
    candidates = list(range(8, 18))
    scored = []
    for hour in candidates:
        congestion = hour_counts.get(hour, 0)
        # lower congestion -> better score
        congestion_score = congestion
        start_time = f"{hour:02d}:00"
        scored.append(SuggestTimeSlot(start_time=start_time, congestion_score=float(congestion_score)))

    # sort by congestion ascending
    scored.sort(key=lambda x: x.congestion_score)
    top = scored[:3]
    return SuggestTimeResponse(suggested_slots=top)


# To run locally:
# uvicorn main:app --reload --host 0.0.0.0 --port 8000

