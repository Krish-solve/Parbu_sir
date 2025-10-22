from fastapi import FastAPI, status, Depends, HTTPException, UploadFile, File,Query, Body
from typing import Annotated,Dict,Any
from pydantic import BaseModel, EmailStr, RootModel
from fastapi import Body
from pydantic import BaseModel, EmailStr
import models
from sqlalchemy.orm import Session
from db import engine, SessionLocal
import db
from email.mime.text import MIMEText
import smtplib
import random
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import os
from sqlalchemy import Table, Column, String, MetaData,text,inspect
from typing import List, Dict,Optional

app = FastAPI()

models.Base.metadata.create_all(bind=engine)

react_link = "http://localhost:5173"
app.add_middleware(
    CORSMiddleware,
    allow_origins=[react_link], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"]
)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Emails(BaseModel):
    email: EmailStr
    password: str
    name:str

class Login(BaseModel):
    email:EmailStr
    password:str

db_dep = Annotated[Session, Depends(get_db)]

# OTP store
otp_store = {}
admin_email="2k20ece039@kiot.ac.in"
admin_password="2k20ece039"
# Sending mail as otp
def send_email(receiver_email: str, otp: str):
    sender_email = "krishrocky08@gmail.com"
    sender_password = "rehn wjua cjcy tfdv"
    subject = "Your OTP Verification Code"
    body = f"Your OTP code is: {otp}. It expires in 5 minutes."
    
    message = MIMEText(body)
    message["Subject"] = subject
    message["From"] = sender_email
    message["To"] = receiver_email
    
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender_email, sender_password)
        server.send_message(message)
# Otp generator
def otp_send():
    return str(random.randint(100000, 999999))

# Sign up call
current_verifying_email = None  
pending_users = {}  
# Sign up call
@app.post("/signup/", status_code=status.HTTP_201_CREATED)
async def sign_up(email_enterd: Emails, db: db_dep):
    global current_verifying_email
    already = db.query(models.Parbu_sir).filter(models.Parbu_sir.email == email_enterd.email).all()
    if already:
        return {"message": "Email already used"}
    
    sended_otp = otp_send()
    # otp_store[email_enterd.email] = sended_otp
    pending_users[email_enterd.email] = {"password": email_enterd.password, "otp": sended_otp}
    current_verifying_email = email_enterd.email  
    send_email(email_enterd.email, sended_otp)
    
    return {"message": "OTP send"}
#login
@app.post("/login/", status_code=status.HTTP_201_CREATED)
async def login_page(email_login: Login, db: db_dep):
    # Check admin
    if email_login.email == admin_email and email_login.password == admin_password:
        return {"message": "mail_success", "person": "admin"}
    user = db.query(models.Parbu_sir).filter(
        models.Parbu_sir.email == email_login.email,
        models.Parbu_sir.password == email_login.password
    ).first()
    if user:
        return {"message": "mail_success", "person": "normal"}
    else:
        return {"message": "mail_not_logined", "person": "mistake"}

# otp_page
class Otp_page(BaseModel):
    otp: str
@app.post("/otp/", status_code=status.HTTP_202_ACCEPTED)
async def otp_page(otp_entered: Otp_page, db: db_dep):
    global current_verifying_email
    if not current_verifying_email:
        return {"message": "No email"}
    user_data = pending_users.get(current_verifying_email)
    if not user_data:
        return {"message": "No pending user"}
    if otp_entered.otp == user_data["otp"]:
        db_user = models.Parbu_sir(email=current_verifying_email, password=user_data["password"])
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        del pending_users[current_verifying_email]
        current_verifying_email = None
        return {"message": "successfully"}
    else:
        return {"message": "invalid"}
    
@app.post("/upload_excel/")
async def upload_excel(db: db_dep, file: UploadFile = File(...)):
    # Save uploaded file
    file_location = f"temp_{file.filename}"
    with open(file_location, "wb") as f:
        f.write(await file.read())

    # Read Excel
    try:
        df = pd.read_excel(file_location)
    except Exception as e:
        return {"error": f"Failed to read Excel: {e}"}

    # Convert to CSV
    csv_file = file_location.replace(".xlsx", ".csv")
    df.to_csv(csv_file, index=False)

    # Create dynamic table name
    table_name = os.path.splitext(file.filename)[0].lower()

    # Sanitize column names (replace spaces, numbers-only → prefix with col_)
    clean_columns = []
    for col in df.columns:
        col_name = str(col).strip().replace(" ", "_")
        if col_name.isdigit():  # if column name is only numbers
            col_name = f"col_{col_name}"
        clean_columns.append(col_name)
    df.columns = clean_columns  # update dataframe with cleaned names
    from sqlalchemy import Table, Column, String, MetaData
    metadata = MetaData()
    columns = [Column(col, String(255)) for col in clean_columns]
    table = Table(table_name, metadata, *columns)
    # Drop if exists & create new
    with engine.connect() as conn:
        if engine.dialect.has_table(conn, table_name):
            table.drop(engine)
        table.create(engine)

    # Insert CSV data into DB
    df.to_sql(table_name, con=engine, if_exists="append", index=False)

    return {
        "message": "Excel converted to CSV and inserted into DB",
        "csv_file": csv_file,
        "table_name": table_name,
        "rows_inserted": len(df),
        "columns": clean_columns
    }
# fetch data
# class Fetch_data(BaseModel):
#     ITEMS:str
    
# @app.get("/fetch/")
# def fetch_data(table_name: str, db:db_dep):
#     try:
#         query = text(f"SELECT * FROM {table_name}")
#         result = db.execute(query).fetchall()
#         columns = result[0].keys() if result else []
#         data = [dict(zip(columns, row)) for row in result]
#         return {"table": table_name, "rows": len(data), "data": data}
#     except Exception as e:
#         return {"error": str(e)}

@app.get("/tables", response_model=List[str])
def get_tables():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    return [t for t in tables if t.lower() != "emails"]

# 2. Get available size columns dynamically (exclude first 3 fixed columns)
@app.get("/sizes", response_model=List[str])
def get_sizes(table: str = Query(...)):
    inspector = inspect(engine)
    cols = [col["name"] for col in inspector.get_columns(table)]
    return cols[3:]  # skip ITEMS, ITEM SHORT CODE, FAMILY CODE

# 3. Get items for dropdown
@app.get("/items", response_model=List[str])
def get_items(table: str = Query(...), db: Session = Depends(get_db)):
    query = text(f"SELECT DISTINCT ITEMS FROM `{table}` ORDER BY ITEMS")
    result = db.execute(query).fetchall()
    return [str(row[0]) for row in result if row[0] is not None]

# 4. Get cell value for given item + size column
@app.get("/size-data")
def get_size_data(
    table: str = Query(...),
    size: str = Query(...),
    item: str = Query(...),
    db: Session = Depends(get_db)
):
    query = text(f"SELECT `ITEM SHORT CODE`, `FAMILY CODE`,`{size}` FROM `{table}` WHERE ITEMS = :item LIMIT 1")
    row = db.execute(query, {"item": item}).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="No data found")
    return {"item": item, "size": size, "value": row[2], "itemcode":row[0]}


# add data in column
# @app.post('/get-column')
# async def add_data(
#     table:str=Query(...),
#     db:Session=Depends(get_db)
# ):
#     inspector=inspect(engine)
#     try:
#         cols=inspector.get_columns(table)
#         return {"columns": [col['name'] for col in cols]
#                 }
#     except Exception as e:
#         raise HTTPException(status_code=400,details=str(e))

@app.get("/showtables/", response_model=List[str])
async def show_tables(db: Session = Depends(get_db)):
    try:
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        return tables
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    
    
@app.get("/getcolum/")
async def pathcolumn(table: str = Query(...)):
    inspector = inspect(engine)
    try:
        col = inspector.get_columns(table)
        if not col:
            raise HTTPException(status_code=404, detail=f"Table '{table}' not found")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    return [t for t in col]

@app.post("/postdata/")
async def createdata(
    table: str = Query(...),
    data: dict = Body(...),
    db: Session = Depends(get_db)
):
    try:
        if not isinstance(data, dict):
            raise HTTPException(status_code=400, detail="Body must be a JSON object")

        # Clean values
        cleaned_data = {k: (v if v not in ("", []) else None) for k, v in data.items()}

        # Get actual table columns
        inspector = inspect(db.bind)
        table_columns = [col["name"] for col in inspector.get_columns(table)]

        # Keep only valid columns
        valid_data = {k: v for k, v in cleaned_data.items() if k in table_columns}
        if not valid_data:
            raise HTTPException(status_code=400, detail="No valid columns in data")

        # Build SQL with safe parameter names
        sql_columns = []
        sql_placeholders = []
        params = {}

        for i, (col, val) in enumerate(valid_data.items()):     
            sql_columns.append(f"`{col}`")
            safe_key = f"p{i}"
            sql_placeholders.append(f":{safe_key}")
            params[safe_key] = val

        query = text(f"INSERT INTO `{table}` ({','.join(sql_columns)}) VALUES ({','.join(sql_placeholders)})")

        db.execute(query, params)
        db.commit()

        return {
            "message": f"Row inserted into {table}",
            "data": valid_data
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/detele")
async def deletedata(
    table: str = Query(..., description="Table name"),
    column: str = Query(..., description="Column name to match"),
    value: str = Query(..., description="Value to match"),
    db: Session = Depends(get_db)
):
    try:
        query=text(f"DELETE FROM `{table}` WHERE `{column}`=:value")
        result=db.execute(query,{"value":value})
        db.commit()
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="No row found to delete")
        return {"message": f"Row(s) deleted from {table} where {column} = {value}"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/rows/")
def get_rows(table: str = Query(...), db: Session = Depends(get_db)):
    query = text(f"SELECT * FROM `{table}`")
    result = db.execute(query).fetchall()
    rows = [dict(row._mapping) for row in result]
    return rows


@app.get("/selet-table/", response_model=List[str])
def get_tables():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    return [t for t in tables if t.lower()]

#Delete row by ID 
@app.delete("/delete-row/")
def delete_row(
    table: str = Query(...),
    id_column: str = Query("id"),
    value: str = Query(...),
    db: Session = Depends(get_db)
):
    query = text(f"DELETE FROM `{table}` WHERE `{id_column}` = :value")
    result = db.execute(query, {"value": value})
    db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="No row found")
    return {"message": f"Deleted row where {id_column}={value} from {table}"}


