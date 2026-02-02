import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function test() {
    console.log('Starting verification...');

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 1. Create Student
    console.log('1. Creating student...');
    const createRes = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'John Doe', email: 'john@example.com', course: 'CS101' })
    });

    if (createRes.status !== 201) {
        console.error('Create failed:', await createRes.text());
        process.exit(1);
    }

    const createdStudent = await createRes.json();
    assert.strictEqual(createRes.status, 201);
    assert.strictEqual(createdStudent.name, 'John Doe');
    console.log('   Passed: Student created', createdStudent.id);

    // 2. Read All
    console.log('2. Reading all students...');
    const readAllRes = await fetch(`${BASE_URL}/students`);
    const allStudents = await readAllRes.json();
    assert.strictEqual(readAllRes.status, 200);
    assert.ok(allStudents.length > 0);
    console.log('   Passed: Students list retrieved');

    // 3. Read One
    console.log('3. Reading student by ID...');
    const readOneRes = await fetch(`${BASE_URL}/students/${createdStudent.id}`);
    const foundStudent = await readOneRes.json();
    assert.strictEqual(readOneRes.status, 200);
    assert.strictEqual(foundStudent.id, createdStudent.id);
    console.log('   Passed: Student found');

    // 4. Update
    console.log('4. Updating student...');
    const updateRes = await fetch(`${BASE_URL}/students/${createdStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: 'CS102' })
    });
    const updatedStudent = await updateRes.json();
    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updatedStudent.course, 'CS102');
    console.log('   Passed: Student updated');

    // 5. Delete
    console.log('5. Deleting student...');
    const deleteRes = await fetch(`${BASE_URL}/students/${createdStudent.id}`, {
        method: 'DELETE'
    });
    assert.strictEqual(deleteRes.status, 200);
    console.log('   Passed: Student deleted');

    // 6. Verify Deletion
    console.log('6. Verifying deletion...');
    const verifyDelRes = await fetch(`${BASE_URL}/students/${createdStudent.id}`);
    assert.strictEqual(verifyDelRes.status, 404);
    console.log('   Passed: Student not found as expected');

    console.log('All tests passed!');
}

test().catch(err => {
    console.error('Test failed:', err);
    process.exit(1);
});
