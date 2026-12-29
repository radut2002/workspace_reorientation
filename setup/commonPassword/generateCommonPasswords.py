f = open('./commonPasswords-initial.txt', 'r')

passwords = []

for word in f:
    # Used 8 because python counts carriage returns. If we use >7 or >=8 it keeps 7 long passwords
    if len(word) > 8:
        passwords.append(word)


f.close()

# Remove duplicates
passwords = list(set(passwords))

with open("passwords.txt", "w") as txt_file:
    for word in passwords:
        txt_file.write(word)