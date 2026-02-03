// Update test meeting with sample notes
db.meetings.updateOne(
  { _id: ObjectId("698044404b63b7ac4dc83afd") },
  {
    $set: {
      collaborativeNotes: `Orientation Meeting

Agenda:
- Welcome new students
- Introduction to the program
- Campus tour schedule

Discussion:
We decided to conduct orientation in two batches - morning and afternoon sessions.
The team agreed to use the main auditorium for presentations.

Action Items:
- @Sarah will prepare welcome kits for all students
- @Mike needs to coordinate with facilities for room setup
- Marketing team should send orientation schedule emails by tomorrow

Key Decisions:
- Orientation date confirmed for March 1st
- Budget approved for catering services
- Student mentors will be assigned during the orientation`,
    },
  },
);

print("Meeting updated successfully!");
