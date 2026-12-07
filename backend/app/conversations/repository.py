from functools import cache

import boto3
from boto3.dynamodb.conditions import Key


# The conversations table (keys in docs/adr/0018), given to routes with Depends; made once, on first use.
@cache
def conversations_table():
    return boto3.resource("dynamodb").Table("laudo-conversations")


def put_meta(table, conversation_id, title, created_at, user):
    table.put_item(Item={
        "PK": f"CONV#{conversation_id}",
        "SK": "META",
        "title": title,
        "created_at": created_at,
        "user": user,
    })


def put_turn(table, conversation_id, number, question, answer, citations):
    table.put_item(Item={
        "PK": f"CONV#{conversation_id}",
        # Zero-padded, so TURN#0010 sorts after TURN#0009.
        "SK": f"TURN#{number:04d}",
        "question": question,
        "answer": answer,
        "citations": citations,
    })



# The conversation's turns, oldest first (SK sorts TURN#0001, TURN#0002, ...).
def get_turns(table, conversation_id):
    response = table.query(
        KeyConditionExpression=Key("PK").eq(f"CONV#{conversation_id}") & Key("SK").begins_with("TURN#"),
    )
    return response["Items"]
