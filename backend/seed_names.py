import json
from database import get_database_connection
from database import init_database


# GETS NAMES FROM LIST
def load_names_from_json(path):
    with open(path, "r") as file:
        return json.load(file)

# PUTS NAMES INTO DATABASE
def insert_names(names):
    connection = get_database_connection()
    for name in names:
        connection.execute(
            "INSERT OR IGNORE INTO name(name_id, name, gender) VALUES (?, ?, ?)", (name["id"], name["name"], name["gender"])
        ) 
    connection.commit() 
    connection.close()   
    return len(names)

# RUN ALL FUNCTIONS
def main():
    init_database()
    names = load_names_from_json("data/names.json")
    count = insert_names(names)
    print(f"Inserted {count} names")

if __name__ == "__main__":
    main()