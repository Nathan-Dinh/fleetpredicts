"""Quick test for src/api.py - run while uvicorn is serving."""
import requests
import json

BASE = "http://127.0.0.1:8000"

tests = [
    {
        "name": "Raw strings - bad condition (expect Maintenance Required)",
        "data": {
            "Mileage": 58765,
            "Vehicle_Age": 1,
            "Service_History": 9,
            "Maintenance_History": "Poor",
            "Tire_Condition": "Worn Out",
            "Brake_Condition": "Worn Out",
            "Battery_Status": "Weak",
        },
    },
    {
        "name": "Raw strings - good condition (expect Healthy)",
        "data": {
            "Mileage": 30000,
            "Vehicle_Age": 2,
            "Service_History": 3,
            "Maintenance_History": "Good",
            "Tire_Condition": "New",
            "Brake_Condition": "Good",
            "Battery_Status": "Good",
        },
    },
    {
        "name": "Pre-encoded integers - mixed (expect mid-range)",
        "data": {
            "Mileage": 50000,
            "Vehicle_Age": 5,
            "Service_History": 5,
            "Maintenance_History": 1,
            "Tire_Condition": 1,
            "Brake_Condition": 0,
            "Battery_Status": 1,
        },
    },
]

print("=== Health Check ===")
r = requests.get(f"{BASE}/health")
print(json.dumps(r.json(), indent=2))

for t in tests:
    print(f"\n=== {t['name']} ===")
    print(f"Input: {t['data']}")
    r = requests.post(f"{BASE}/predict", json=t["data"])
    print(f"Response: {json.dumps(r.json(), indent=2)}")
