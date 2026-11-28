"""Fine-tune a model on CasaLuma's policies with the OpenAI fine-tuning API.
Usage: uv run fine_tune.py            start a job and wait for it (about 10 to 30 minutes)
       uv run fine_tune.py --status   check the job you started earlier (if you closed the terminal)
The job id goes to ft_job.txt as soon as the job starts; the finished model id goes to ft_model.txt."""
import os
import sys
import time
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
# GPT-6 models cannot be fine-tuned. gpt-4.1-mini is the fine-tunable model (OpenAI lists its shutdown as 14 Jan 2027).
BASE_MODEL = os.getenv("FT_BASE_MODEL", "gpt-4.1-mini-2025-04-14")
client = OpenAI()
JOB_FILE, MODEL_FILE = Path("ft_job.txt"), Path("ft_model.txt")


def start() -> str:
    train = client.files.create(file=open("finetune/training.jsonl", "rb"), purpose="fine-tune")
    valid = client.files.create(file=open("finetune/validation.jsonl", "rb"), purpose="fine-tune")
    print(f"Uploaded training file {train.id} and validation file {valid.id}")
    job = client.fine_tuning.jobs.create(
        model=BASE_MODEL, training_file=train.id, validation_file=valid.id, suffix="casaluma-policy",
        method={"type": "supervised", "supervised": {"hyperparameters": {"n_epochs": 3}}})
    JOB_FILE.write_text(job.id)
    print(f"Started fine-tuning job {job.id} on {BASE_MODEL} (saved to {JOB_FILE})")
    return job.id


def wait(job_id: str) -> None:
    seen = set()
    while True:
        job = client.fine_tuning.jobs.retrieve(job_id)
        for ev in reversed(client.fine_tuning.jobs.list_events(job_id, limit=20).data):
            if ev.id not in seen:
                seen.add(ev.id)
                print(f"  {time.strftime('%H:%M:%S', time.localtime(ev.created_at))}  {ev.message}")
        if job.status in ("succeeded", "failed", "cancelled"):
            break
        time.sleep(30)
    print(f"\nJob {job.status}.")
    if job.status == "succeeded":
        MODEL_FILE.write_text(job.fine_tuned_model)
        print(f"Your model: {job.fine_tuned_model} (saved to {MODEL_FILE})")
    elif job.error:
        print(f"Error: {job.error.message}")


if __name__ == "__main__":
    if "--status" in sys.argv:
        wait(JOB_FILE.read_text().strip())
    else:
        wait(start())
